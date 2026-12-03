export interface Env {
  ASSETS: Fetcher
  DB: D1Database
  MEDIA: R2Bucket
  CDN_BASE_URL: string
}

interface AttendeeRow {
  id: string
  name: string
  avatar_key: string
  created_at: string
  show_on_wall: number
}

const MAX_UPLOAD_BYTES = 500 * 1024 // 500 KB max (client compresses to ~20-60 KB WebP/JPEG)
const ALLOWED_MIME: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
}

function jsonResponse(data: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    },
  })
}

function sanitizeName(raw: string): string {
  return raw.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim()
}

function detectImageType(bytes: Uint8Array): 'image/webp' | 'image/jpeg' | 'image/png' | null {
  if (bytes.length < 12) return null

  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg'
  }

  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png'
  }

  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp'
  }

  return null
}

async function handleCdnRequest(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  key: string,
): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405 })
  }

  if (!/^avatars\/[a-zA-Z0-9_-]+\.(webp|jpg|png)$/.test(key)) {
    return new Response('Not Found', { status: 404 })
  }

  const cache = caches.default
  const cacheKey = new Request(request.url, { method: 'GET' })
  const cached = await cache.match(cacheKey)
  if (cached) {
    return cached
  }

  const object = await env.MEDIA.get(key)
  if (!object) {
    return new Response('Not Found', {
      status: 404,
      headers: { 'Cache-Control': 'public, max-age=30' },
    })
  }

  const headers = new Headers()
  object.writeHttpMetadata(headers)
  headers.set('ETag', object.httpEtag)
  headers.set('Cache-Control', 'public, max-age=31536000, immutable')
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('Cross-Origin-Resource-Policy', 'cross-origin')
  headers.set('Access-Control-Allow-Origin', '*')

  const response = new Response(request.method === 'HEAD' ? null : object.body, {
    status: 200,
    headers,
  })

  if (request.method === 'GET') {
    ctx.waitUntil(cache.put(cacheKey, response.clone()))
  }

  return response
}

async function handleGetAttendees(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
): Promise<Response> {
  const url = new URL(request.url)
  const page = Math.max(1, Number.parseInt(url.searchParams.get('page') || '1', 10) || 1)
  const limit = Math.min(50, Math.max(1, Number.parseInt(url.searchParams.get('limit') || '12', 10) || 12))
  const search = sanitizeName(url.searchParams.get('search') || '')
  const fresh = url.searchParams.get('fresh') === '1'
  const offset = (page - 1) * limit

  const cache = caches.default
  const cacheable = !search && !fresh
  const cacheKey = new Request(`${url.origin}/api/attendees?page=${page}&limit=${limit}`, {
    method: 'GET',
  })

  if (cacheable) {
    const hit = await cache.match(cacheKey)
    if (hit) return hit
  }

  const cdnBase = (env.CDN_BASE_URL || 'https://cdn.hangout.gdgoau.com').replace(/\/$/, '')

  // Deduplicated CTE so each unique person is counted once; private users (show_on_wall = 0)
  // are counted in total turnout but never returned in the public list or search results.
  const dedupedCte = `
    WITH unique_attendees AS (
      SELECT
        id,
        name,
        avatar_key,
        created_at,
        COALESCE(show_on_wall, 1) AS show_on_wall,
        ROW_NUMBER() OVER (
          PARTITION BY LOWER(TRIM(name))
          ORDER BY created_at DESC, id DESC
        ) AS rn
      FROM attendees
    )
  `

  let rows: AttendeeRow[] = []
  let total = 0
  let visibleTotal = 0

  if (search) {
    const pattern = `%${search}%`
    const [visibleCountRes, listRes] = await Promise.all([
      env.DB.prepare(
        `${dedupedCte} SELECT COUNT(*) as total FROM unique_attendees WHERE rn = 1 AND show_on_wall = 1 AND name LIKE ?`,
      )
        .bind(pattern)
        .first<{ total: number }>(),
      env.DB.prepare(
        `${dedupedCte} SELECT id, name, avatar_key, created_at, show_on_wall FROM unique_attendees WHERE rn = 1 AND show_on_wall = 1 AND name LIKE ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      )
        .bind(pattern, limit, offset)
        .all<AttendeeRow>(),
    ])
    visibleTotal = Number(visibleCountRes?.total ?? 0)
    total = visibleTotal
    rows = listRes.results ?? []
  } else {
    const [allCountRes, visibleCountRes, listRes] = await Promise.all([
      env.DB.prepare(`${dedupedCte} SELECT COUNT(*) as total FROM unique_attendees WHERE rn = 1`).first<{
        total: number
      }>(),
      env.DB.prepare(
        `${dedupedCte} SELECT COUNT(*) as total FROM unique_attendees WHERE rn = 1 AND show_on_wall = 1`,
      ).first<{ total: number }>(),
      env.DB.prepare(
        `${dedupedCte} SELECT id, name, avatar_key, created_at, show_on_wall FROM unique_attendees WHERE rn = 1 AND show_on_wall = 1 ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      )
        .bind(limit, offset)
        .all<AttendeeRow>(),
    ])
    total = Number(allCountRes?.total ?? 0)
    visibleTotal = Number(visibleCountRes?.total ?? 0)
    rows = listRes.results ?? []
  }

  const items = rows.map((row) => ({
    id: row.id,
    name: row.name,
    avatarUrl: row.avatar_key ? `${cdnBase}/${row.avatar_key}` : '',
    joinedAt: row.created_at,
  }))

  const response = jsonResponse(
    {
      items,
      total,
      page,
      hasMore: offset + items.length < visibleTotal,
    },
    200,
    {
      'Cache-Control': cacheable
        ? 'public, max-age=60, s-maxage=120, stale-while-revalidate=300'
        : 'no-store',
    },
  )

  if (cacheable) {
    ctx.waitUntil(cache.put(cacheKey, response.clone()))
  }

  return response
}

async function handleCreateAttendee(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
): Promise<Response> {
  const contentType = request.headers.get('content-type') || ''
  if (!contentType.includes('multipart/form-data')) {
    return jsonResponse({ error: 'Expected multipart/form-data upload.' }, 400)
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return jsonResponse({ error: 'Invalid form submission.' }, 400)
  }

  const rawName = formData.get('name')
  const fileEntry = formData.get('photo')
  const rawShowOnWall = formData.get('showOnWall')
  const showOnWall = rawShowOnWall !== 'false'

  if (typeof rawName !== 'string') {
    return jsonResponse({ error: 'Full name is required.' }, 400)
  }

  const name = sanitizeName(rawName)
  if (name.length < 2 || name.length > 60) {
    return jsonResponse({ error: 'Full name must be between 2 and 60 characters.' }, 400)
  }

  const newKeyId = crypto.randomUUID()
  let avatarKey = ''

  if (showOnWall) {
    if (!(fileEntry instanceof File)) {
      return jsonResponse({ error: 'A valid picture is required.' }, 400)
    }

    if (fileEntry.size === 0 || fileEntry.size > MAX_UPLOAD_BYTES) {
      return jsonResponse({ error: 'Compressed picture must be under 500 KB.' }, 400)
    }

    const bytes = new Uint8Array(await fileEntry.arrayBuffer())
    const detectedMime = detectImageType(bytes)
    if (!detectedMime || !(detectedMime in ALLOWED_MIME)) {
      return jsonResponse({ error: 'Only real JPG, PNG, or WebP pictures are allowed.' }, 400)
    }

    const ext = ALLOWED_MIME[detectedMime]
    avatarKey = `avatars/${newKeyId}.${ext}`

    await env.MEDIA.put(avatarKey, bytes, {
      httpMetadata: {
        contentType: detectedMime,
        cacheControl: 'public, max-age=31536000, immutable',
      },
    })
  }

  // Prevent duplicates: if this person already registered, update their existing record
  const existing = await env.DB.prepare(
    'SELECT id, avatar_key FROM attendees WHERE LOWER(TRIM(name)) = LOWER(?) LIMIT 1',
  )
    .bind(name)
    .first<{ id: string; avatar_key: string }>()

  let recordId = newKeyId
  const wallFlag = showOnWall ? 1 : 0

  if (existing) {
    recordId = existing.id
    await env.DB.prepare(
      "UPDATE attendees SET name = ?, avatar_key = ?, show_on_wall = ?, created_at = datetime('now') WHERE id = ?",
    )
      .bind(name, avatarKey, wallFlag, existing.id)
      .run()

    if (existing.avatar_key && existing.avatar_key !== avatarKey) {
      ctx.waitUntil(env.MEDIA.delete(existing.avatar_key))
    }
  } else {
    await env.DB.prepare(
      'INSERT INTO attendees (id, name, avatar_key, show_on_wall) VALUES (?, ?, ?, ?)',
    )
      .bind(recordId, name, avatarKey, wallFlag)
      .run()
  }

  const url = new URL(request.url)
  const page1Key = new Request(`${url.origin}/api/attendees?page=1&limit=12`, { method: 'GET' })
  ctx.waitUntil(caches.default.delete(page1Key))

  const cdnBase = (env.CDN_BASE_URL || 'https://cdn.hangout.gdgoau.com').replace(/\/$/, '')

  return jsonResponse(
    {
      id: recordId,
      name,
      avatarUrl: avatarKey ? `${cdnBase}/${avatarKey}` : '',
      joinedAt: new Date().toISOString(),
      showOnWall,
      updated: Boolean(existing),
    },
    existing ? 200 : 201,
    { 'Cache-Control': 'no-store' },
  )
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url)

    if (url.hostname === 'cdn.hangout.gdgoau.com') {
      const key = url.pathname.replace(/^\/+/, '')
      return handleCdnRequest(request, env, ctx, key)
    }

    if (url.pathname === '/api/attendees') {
      if (request.method === 'GET') {
        return handleGetAttendees(request, env, ctx)
      }
      if (request.method === 'POST') {
        return handleCreateAttendee(request, env, ctx)
      }
      return jsonResponse({ error: 'Method not allowed' }, 405)
    }

    if (url.pathname === '/api/health') {
      return jsonResponse({ ok: true, service: 'gdgoau-hangout-2026' })
    }

    return env.ASSETS.fetch(request)
  },
}
