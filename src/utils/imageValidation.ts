export const FLYER_WIDTH = 818
export const FLYER_HEIGHT = 1024

// Exact photo window coordinates measured from the updated 818x1024 Ile-Ife Run Club flyer
export const FLYER_BOX = {
  x: 200,
  y: 292,
  width: 408,
  height: 409,
} as const

export const FLYER_ASPECT = FLYER_BOX.width / FLYER_BOX.height

const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5 MB raw upload limit
const OUTPUT_WIDTH = 520
const OUTPUT_HEIGHT = Math.round(OUTPUT_WIDTH / FLYER_ASPECT) // 486px (matches 443:414)
const ASPECT_TOLERANCE = 0.04

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

export interface LoadedRawImage {
  objectUrl: string
  naturalWidth: number
  naturalHeight: number
  needsCrop: boolean
}

export interface CropRegion {
  sx: number
  sy: number
  sw: number
  sh: number
}

export interface ValidatedImage {
  previewUrl: string
  blob: Blob
  sizeKb: number
  mimeType: string
}

/**
 * Confirms the actual file signature (magic bytes) is JPEG, PNG, or WebP.
 * Blocks renamed scripts, SVGs, HTML files, or non-image uploads.
 */
async function hasValidImageSignature(file: File): Promise<boolean> {
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  if (header.length < 12) return false

  const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff

  const isPng =
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47 &&
    header[4] === 0x0d &&
    header[5] === 0x0a &&
    header[6] === 0x1a &&
    header[7] === 0x0a

  const isWebp =
    header[0] === 0x52 &&
    header[1] === 0x49 &&
    header[2] === 0x46 &&
    header[3] === 0x46 &&
    header[8] === 0x57 &&
    header[9] === 0x45 &&
    header[10] === 0x42 &&
    header[11] === 0x50

  return isJpeg || isPng || isWebp
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not read this picture. Try a different image.'))
    img.src = src
  })
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality)
  })
}

/**
 * Step 1: Verify the uploaded file is a genuine JPG, PNG, or WebP image
 * and check whether its aspect ratio matches the flyer window.
 */
export async function validateRawImageFile(file: File): Promise<LoadedRawImage> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Please upload a JPG, PNG, or WebP picture.')
  }

  if (file.size === 0) {
    throw new Error('This file appears to be empty.')
  }

  if (file.size > MAX_FILE_BYTES) {
    throw new Error('Picture is too large. Please choose one under 5 MB.')
  }

  const validSignature = await hasValidImageSignature(file)
  if (!validSignature) {
    throw new Error(
      'That file does not look like a valid picture. Please upload a real JPG, PNG, or WebP photo.',
    )
  }

  const objectUrl = URL.createObjectURL(file)
  try {
    const img = await loadImageElement(objectUrl)
    if (img.naturalWidth < 64 || img.naturalHeight < 64) {
      URL.revokeObjectURL(objectUrl)
      throw new Error('Picture is too small. Please pick a clearer photo.')
    }

    const ratio = img.naturalWidth / img.naturalHeight
    const needsCrop = Math.abs(ratio - FLYER_ASPECT) > ASPECT_TOLERANCE

    return {
      objectUrl,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
      needsCrop,
    }
  } catch (err) {
    URL.revokeObjectURL(objectUrl)
    throw err
  }
}

/**
 * Step 2: Crop to the chosen region (or default center-fit) and compress on
 * a clean offscreen canvas so camera metadata is stripped and file size is tiny.
 */
export async function cropAndCompressImage(
  sourceUrl: string,
  crop?: CropRegion,
): Promise<ValidatedImage> {
  const img = await loadImageElement(sourceUrl)
  const canvas = document.createElement('canvas')
  canvas.width = OUTPUT_WIDTH
  canvas.height = OUTPUT_HEIGHT

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Your browser could not process this picture.')
  }

  let sx = 0
  let sy = 0
  let sw = img.naturalWidth
  let sh = img.naturalHeight

  if (crop) {
    sx = crop.sx
    sy = crop.sy
    sw = crop.sw
    sh = crop.sh
  } else {
    const srcRatio = img.naturalWidth / img.naturalHeight
    if (srcRatio > FLYER_ASPECT) {
      sh = img.naturalHeight
      sw = sh * FLYER_ASPECT
      sx = (img.naturalWidth - sw) / 2
      sy = 0
    } else {
      sw = img.naturalWidth
      sh = sw / FLYER_ASPECT
      sx = 0
      sy = (img.naturalHeight - sh) / 2
    }
  }

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT)

  let blob = await canvasToBlob(canvas, 'image/webp', 0.84)
  let mimeType = 'image/webp'

  if (!blob || blob.type !== 'image/webp') {
    blob = await canvasToBlob(canvas, 'image/jpeg', 0.86)
    mimeType = 'image/jpeg'
  }

  if (!blob) {
    throw new Error('Could not compress this picture. Please try another one.')
  }

  const previewUrl = URL.createObjectURL(blob)
  return {
    previewUrl,
    blob,
    sizeKb: Math.max(1, Math.round(blob.size / 1024)),
    mimeType,
  }
}

/**
 * Composites the user's cropped photo directly inside the exact 819x1024 flyer PNG.
 */
export async function renderFlyerComposite(
  photoUrl: string,
  flyerOverlayUrl: string,
): Promise<string> {
  const [photoImg, flyerImg] = await Promise.all([
    loadImageElement(photoUrl),
    loadImageElement(flyerOverlayUrl),
  ])

  const canvas = document.createElement('canvas')
  canvas.width = FLYER_WIDTH
  canvas.height = FLYER_HEIGHT

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Could not generate the flyer image.')
  }

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  // 1. Place the user's cropped photo into the exact white window
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(FLYER_BOX.x, FLYER_BOX.y, FLYER_BOX.width, FLYER_BOX.height)
  ctx.drawImage(photoImg, FLYER_BOX.x, FLYER_BOX.y, FLYER_BOX.width, FLYER_BOX.height)

  // 2. Overlay the exact original flyer (green +, Touching Grass tape, shadows stay crisp on top)
  ctx.drawImage(flyerImg, 0, 0, FLYER_WIDTH, FLYER_HEIGHT)

  return canvas.toDataURL('image/png')
}

export function sanitizeFullName(raw: string): string {
  return raw.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim()
}
