export class UnsupportedImageError extends Error {
  fileName: string
  constructor(fileName: string) {
    super(`Cannot read image ${fileName}`)
    this.fileName = fileName
    this.name = 'UnsupportedImageError'
  }
}

/** Longest side of an uploaded photo, in pixels. Big enough for full-screen on retina phones. */
const MAX_SIDE = 1800
const QUALITY = 0.85

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => { URL.revokeObjectURL(url); resolve(img) }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new UnsupportedImageError(file.name)) }
    img.src = url
  })
}

const toBlob = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>(resolve => canvas.toBlob(resolve, type, QUALITY))

/**
 * Scales a photo down to MAX_SIDE and re-encodes it (WebP, or JPEG where the browser can't write WebP),
 * so phone photos of 5–10 MB upload as a few hundred KB. GIFs are kept as they are to keep animation.
 * Browsers apply the photo's EXIF rotation when drawing, so portrait shots stay upright.
 */
export async function prepareImage(file: File): Promise<File> {
  if (file.type === 'image/gif') return file
  const img = await loadImage(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.naturalWidth * scale)
  canvas.height = Math.round(img.naturalHeight * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new UnsupportedImageError(file.name)
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

  // Browsers that cannot encode WebP silently return PNG instead, so check what came back.
  let blob = await toBlob(canvas, 'image/webp')
  if (!blob || blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg')
  if (!blob) throw new UnsupportedImageError(file.name)

  const ext = blob.type === 'image/webp' ? 'webp' : 'jpg'
  const base = file.name.replace(/\.[^.]+$/, '') || 'photo'
  return new File([blob], `${base}.${ext}`, { type: blob.type })
}
