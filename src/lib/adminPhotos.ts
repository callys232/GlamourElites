import { MEDIA_BUCKET, supabase } from './supabase'
import { prepareImage } from './imageResize'
import { rememberShareFile } from './shareImage'
import { refreshSiteImages, type SiteImage } from './siteImages'
import { uuid } from './uuid'

function client() {
  if (!supabase) throw new Error('Supabase is not configured')
  return supabase
}

/** Resizes a photo, stores it in the bucket and adds it to the section. Admins only (enforced by RLS). */
export async function uploadPhoto(section: string, original: File, sortOrder: number): Promise<SiteImage> {
  const sb = client()
  const file = await prepareImage(original)
  const ext = file.name.split('.').pop()
  const path = `${section.replace(/[^a-z0-9-]/gi, '_')}/${uuid()}.${ext}`

  const { error: upErr } = await sb.storage.from(MEDIA_BUCKET)
    .upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false })
  if (upErr) throw upErr

  const url = sb.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl
  const { data, error } = await sb.from('site_images')
    .insert({ section, path, url, sort_order: sortOrder })
    .select()
    .single()
  if (error) {
    await sb.storage.from(MEDIA_BUCKET).remove([path]) // don't leave an orphaned file behind
    throw error
  }
  rememberShareFile(url, file)
  return data as SiteImage
}

export async function deletePhoto(img: SiteImage) {
  const sb = client()
  const { error } = await sb.from('site_images').delete().eq('id', img.id)
  if (error) throw error
  // The row is gone, so the site no longer shows it; a leftover file is harmless.
  const { error: rmErr } = await sb.storage.from(MEDIA_BUCKET).remove([img.path])
  if (rmErr) console.warn('Photo file not removed from storage:', rmErr)
}

export async function updatePhotoText(id: string, text: Pick<SiteImage, 'title_en' | 'title_tr' | 'description_en' | 'description_tr'>) {
  const { error } = await client().from('site_images').update(text).eq('id', id)
  if (error) throw error
}

/** Saves a new order for a section: each photo's sort_order becomes its index in `ids`. */
export async function saveOrder(ids: string[]) {
  const sb = client()
  const results = await Promise.all(ids.map((id, i) => sb.from('site_images').update({ sort_order: i }).eq('id', id)))
  const failed = results.find(r => r.error)
  if (failed?.error) throw failed.error
}

/** Reloads photos for the admin and for the public pages in this tab. */
export const reloadPhotos = refreshSiteImages
