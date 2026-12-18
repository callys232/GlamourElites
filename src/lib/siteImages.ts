import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { restSelect, supabaseConfigured } from './supabaseRest'
import type { Lang } from './languageContext'

export type SiteImage = {
  id: string
  section: string
  path: string
  url: string
  title_en: string
  title_tr: string
  description_en: string
  description_tr: string
  sort_order: number
  created_at: string
}

const STORAGE_KEY = 'glamourelites_site_images'

/**
 * Every uploaded photo, loaded once per visit and shared by all components.
 * The last result is kept in localStorage so returning visitors see the uploaded photos at once
 * instead of the built-in ones flashing first.
 */
let images: SiteImage[] = readStored()
const listeners = new Set<() => void>()
let loading: Promise<void> | null = null
let loaded = false

function readStored(): SiteImage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as SiteImage[]) : []
  } catch {
    return []
  }
}

function setImages(next: SiteImage[]) {
  images = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Storage full or unavailable: the photos still show for this visit.
  }
  listeners.forEach(l => l())
}

/** Loads the latest photos from Supabase. Admin pages call this after every change. */
export function refreshSiteImages(): Promise<void> {
  if (!supabaseConfigured) return Promise.resolve()
  loading ??= (async () => {
    try {
      const data = await restSelect<SiteImage>('site_images', 'select=*&order=section,sort_order,created_at')
      loaded = true
      setImages(data)
    } catch (err) {
      console.warn('Could not load site photos; showing the built-in ones.', err)
    } finally {
      loading = null
    }
  })()
  return loading
}

const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => { listeners.delete(cb) }
}
const snapshot = () => images

/** All uploaded photos (every section). */
export function useAllSiteImages(): SiteImage[] {
  const all = useSyncExternalStore(subscribe, snapshot, snapshot)
  useEffect(() => {
    if (!loaded) void refreshSiteImages()
  }, [])
  return all
}

/** Uploaded photos for one section, in display order. Empty means "use the built-in photos". */
export function useSiteImages(section: string): SiteImage[] {
  const all = useAllSiteImages()
  return useMemo(() => all.filter(i => i.section === section), [all, section])
}

/**
 * The URLs to show for a section: the uploads if there are any, otherwise `defaults`.
 * Use for sections without captions (hero, about, services, products).
 */
export function useSectionUrls(section: string, defaults: string[]): string[] {
  const uploaded = useSiteImages(section)
  return useMemo(() => (uploaded.length ? uploaded.map(i => i.url) : defaults), [uploaded, defaults])
}

/** Caption in the visitor's language, falling back to the other language when one is blank. */
export function imageText(img: SiteImage, lang: Lang) {
  const pick = (en: string, tr: string) => (lang === 'tr' ? tr || en : en || tr)
  return { title: pick(img.title_en, img.title_tr), description: pick(img.description_en, img.description_tr) }
}

/** First uploaded photo of a section from `all` (already in display order), or `fallback`. */
export function firstImageUrl(all: SiteImage[], section: string, fallback: string) {
  return all.find(i => i.section === section)?.url ?? fallback
}
