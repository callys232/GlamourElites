/**
 * Posting a photo to WhatsApp from the admin dashboard.
 *
 * Phones (and Windows/macOS where supported) get the system share sheet with the photo itself attached,
 * so the admin can pick WhatsApp → a chat, a group or "My status". Elsewhere we fall back to a wa.me link
 * with the caption and the photo's address. WhatsApp offers no API for posting to Status or Channels,
 * so the final tap always happens in WhatsApp.
 */

const files = new Map<string, File>()

/** Keeps a just-uploaded file so sharing it needs no download. */
export function rememberShareFile(url: string, file: File) {
  files.set(url, file)
}

export function canShareFiles(): boolean {
  try {
    return typeof navigator.canShare === 'function'
      && navigator.canShare({ files: [new File([''], 'x.jpg', { type: 'image/jpeg' })] })
  } catch {
    return false
  }
}

async function fileFor(url: string): Promise<File> {
  const cached = files.get(url)
  if (cached) return cached
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const blob = await res.blob()
  const name = url.split('/').pop()?.split('?')[0] || 'photo.jpg'
  const file = new File([blob], name, { type: blob.type || 'image/jpeg' })
  files.set(url, file)
  return file
}

export type ShareOutcome = 'shared' | 'cancelled' | 'tap-again'

/**
 * Opens the share sheet with the photos. Browsers only allow this right after a tap; if downloading
 * the photos took too long, the files are now cached and the caller should ask for one more tap.
 */
export async function sharePhotos(urls: string[], text: string): Promise<ShareOutcome> {
  const list = await Promise.all(urls.map(fileFor))
  try {
    await navigator.share({ files: list, text })
    return 'shared'
  } catch (err) {
    const name = (err as Error).name
    if (name === 'AbortError') return 'cancelled'
    if (name === 'NotAllowedError') return 'tap-again'
    throw err
  }
}

/** Fallback for browsers that cannot share files: WhatsApp's "choose a chat" screen with text and link. */
export function whatsAppTextShareUrl(text: string, imageUrl?: string) {
  return `https://wa.me/?text=${encodeURIComponent(imageUrl ? `${text}\n${imageUrl}` : text)}`
}
