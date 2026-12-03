export interface Attendee {
  id: string
  name: string
  avatarUrl: string
  joinedAt: string
}

export interface AttendeesResponse {
  items: Attendee[]
  total: number
  page: number
  hasMore: boolean
  fromCache: boolean
}

const CACHE_KEY = 'gdgoau_hangout26_attendees_v2'
export const CACHE_TTL_MS = 2 * 60 * 1000 // 2 minutes expiring client cache

interface CachedPageEntry {
  items: Attendee[]
  total: number
  hasMore: boolean
  expiresAt: number
}

const memoryCache = new Map<string, CachedPageEntry>()

function makeCacheKey(page: number, limit: number): string {
  return `${page}:${limit}`
}

function readPageCache(page: number, limit: number): CachedPageEntry | null {
  const key = makeCacheKey(page, limit)
  const now = Date.now()

  const mem = memoryCache.get(key)
  if (mem && mem.expiresAt > now) {
    return mem
  }

  try {
    const raw = window.localStorage.getItem(`${CACHE_KEY}:${key}`)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CachedPageEntry
    if (parsed.expiresAt > now && Array.isArray(parsed.items)) {
      memoryCache.set(key, parsed)
      return parsed
    }
    window.localStorage.removeItem(`${CACHE_KEY}:${key}`)
  } catch {
    // Ignore storage errors
  }

  return null
}

function writePageCache(
  page: number,
  limit: number,
  data: { items: Attendee[]; total: number; hasMore: boolean },
): void {
  const key = makeCacheKey(page, limit)
  const entry: CachedPageEntry = {
    ...data,
    expiresAt: Date.now() + CACHE_TTL_MS,
  }
  memoryCache.set(key, entry)
  try {
    window.localStorage.setItem(`${CACHE_KEY}:${key}`, JSON.stringify(entry))
  } catch {
    // Ignore quota errors
  }
}

export function clearAttendeesCache(): void {
  memoryCache.clear()
  try {
    const keysToRemove: string[] = []
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i)
      if (k && k.startsWith(CACHE_KEY)) {
        keysToRemove.push(k)
      }
    }
    for (const k of keysToRemove) {
      window.localStorage.removeItem(k)
    }
  } catch {
    // Ignore storage errors
  }
}

export interface FetchAttendeesParams {
  page?: number
  limit?: number
  search?: string
  forceRefresh?: boolean
}

export async function fetchAttendees({
  page = 1,
  limit = 12,
  search = '',
  forceRefresh = false,
}: FetchAttendeesParams = {}): Promise<AttendeesResponse> {
  const query = search.trim()
  const useCache = !query && !forceRefresh

  // Accumulate pages 1..page cleanly so Load More appends smoothly
  const collected: Attendee[] = []
  let total = 0
  let hasMore = false
  let allFromCache = useCache

  for (let current = 1; current <= page; current += 1) {
    if (useCache) {
      const cached = readPageCache(current, limit)
      if (cached) {
        collected.push(...cached.items)
        total = cached.total
        hasMore = cached.hasMore
        continue
      }
    }

    allFromCache = false
    const params = new URLSearchParams({
      page: String(current),
      limit: String(limit),
    })
    if (query) params.set('search', query)
    if (forceRefresh) params.set('fresh', '1')

    const res = await fetch(`/api/attendees?${params.toString()}`)
    if (!res.ok) {
      throw new Error('Could not load the attendee list right now.')
    }

    const data = (await res.json()) as {
      items: Attendee[]
      total: number
      page: number
      hasMore: boolean
    }

    if (!query) {
      writePageCache(current, limit, {
        items: data.items,
        total: data.total,
        hasMore: data.hasMore,
      })
    }

    collected.push(...data.items)
    total = data.total
    hasMore = data.hasMore
  }

  return {
    items: collected,
    total,
    page,
    hasMore,
    fromCache: allFromCache,
  }
}

export async function registerAttendee(
  name: string,
  photoBlob: Blob,
  showOnWall = true,
): Promise<Attendee> {
  const formData = new FormData()
  formData.append('name', name)
  formData.append('showOnWall', showOnWall ? 'true' : 'false')

  if (showOnWall) {
    const ext =
      photoBlob.type === 'image/png' ? 'png' : photoBlob.type === 'image/jpeg' ? 'jpg' : 'webp'
    formData.append('photo', photoBlob, `avatar.${ext}`)
  }

  const res = await fetch('/api/attendees', {
    method: 'POST',
    body: formData,
  })

  if (!res.ok) {
    let message = 'Could not save your attending card. Please try again.'
    try {
      const body = (await res.json()) as { error?: string }
      if (body.error) message = body.error
    } catch {
      // Fallback to default message
    }
    throw new Error(message)
  }

  clearAttendeesCache()
  return (await res.json()) as Attendee
}
