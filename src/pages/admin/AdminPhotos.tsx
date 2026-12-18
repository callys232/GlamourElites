import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, MessageCircle, Trash2, Upload } from 'lucide-react'
import { SITE_SECTIONS, type SectionGroup, type SiteSection } from '../../lib/siteSections'
import { imageText, useAllSiteImages, type SiteImage } from '../../lib/siteImages'
import { deletePhoto, reloadPhotos, saveOrder, updatePhotoText, uploadPhoto } from '../../lib/adminPhotos'
import { UnsupportedImageError } from '../../lib/imageResize'
import { canShareFiles, sharePhotos, whatsAppTextShareUrl } from '../../lib/shareImage'
import { SITE_URL } from '../../lib/config'
import { bookableName, fmt, useLanguage, type Translations } from '../../lib/languageContext'
import { useToast } from '../../component/useToast'
import { adminInputCls } from './ui'

const GROUPS: SectionGroup[] = ['pages', 'services', 'shop']
const errText = (e: unknown) => (e instanceof Error ? e.message : String(e))

function sectionLabel(s: SiteSection, t: Translations) {
  const p = t.admin.photos
  if (s.group === 'services') return fmt(p.service, { name: bookableName(t, s.refId) })
  if (s.group === 'shop') return fmt(p.product, { name: s.name ?? s.refId ?? s.key })
  return p.sections[s.key as keyof typeof p.sections]
}

export default function AdminPhotos() {
  const { t, lang } = useLanguage()
  const p = t.admin.photos
  const { toast } = useToast()
  const all = useAllSiteImages()
  const [key, setKey] = useState(SITE_SECTIONS[0].key)
  const [progress, setProgress] = useState<{ n: number; total: number } | null>(null)
  const [fresh, setFresh] = useState<{ section: string; urls: string[] } | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Always start from the database, not the visitor cache.
  useEffect(() => { void reloadPhotos() }, [])

  const section = SITE_SECTIONS.find(s => s.key === key) ?? SITE_SECTIONS[0]
  const photos = useMemo(() => all.filter(i => i.section === section.key), [all, section.key])
  const counts = useMemo(() => {
    const c = new Map<string, number>()
    all.forEach(i => c.set(i.section, (c.get(i.section) ?? 0) + 1))
    return c
  }, [all])

  const single = section.max === 1
  const full = !single && photos.length >= section.max
  const busy = progress !== null
  const seeMore = fmt(p.shareSeeMore, { url: `${SITE_URL}${section.path}` })

  const onFiles = async (list: FileList | null) => {
    if (!list?.length) return
    const room = single ? 1 : section.max - photos.length
    const files = [...list].slice(0, room)
    const previous = photos
    let order = (photos.at(-1)?.sort_order ?? -1) + 1
    const added: SiteImage[] = []

    for (const [i, file] of files.entries()) {
      setProgress({ n: i + 1, total: files.length })
      try {
        added.push(await uploadPhoto(section.key, file, order++))
      } catch (e) {
        toast(e instanceof UnsupportedImageError ? fmt(p.unsupported, { file: e.fileName }) : fmt(p.failed, { error: errText(e) }), 'error')
      }
    }
    // A single-photo section is replaced only once the new photo is safely stored.
    if (single && added.length) {
      for (const old of previous) await deletePhoto(old).catch(e => console.warn('Old photo not removed:', e))
    }
    await reloadPhotos()
    setProgress(null)
    if (inputRef.current) inputRef.current.value = ''
    if (added.length) {
      toast(fmt(p.uploaded, { n: String(added.length) }), 'success')
      setFresh({ section: section.key, urls: added.map(a => a.url) })
    }
  }

  const move = async (index: number, dir: -1 | 1) => {
    const ids = photos.map(x => x.id)
    const j = index + dir
    if (j < 0 || j >= ids.length) return
    ;[ids[index], ids[j]] = [ids[j], ids[index]]
    try {
      await saveOrder(ids)
    } catch (e) {
      toast(fmt(p.failed, { error: errText(e) }), 'error')
    }
    await reloadPhotos()
  }

  const remove = async (img: SiteImage) => {
    if (!window.confirm(p.deleteConfirm)) return
    try {
      await deletePhoto(img)
      toast(p.deleted, 'info')
    } catch (e) {
      toast(fmt(p.failed, { error: errText(e) }), 'error')
    }
    await reloadPhotos()
  }

  const freshHere = fresh?.section === section.key ? fresh.urls : []

  return (
    <div className="md:grid md:grid-cols-[240px_1fr] md:gap-8">
      {/* Section picker: dropdown on phones, list on larger screens */}
      <div className="md:hidden mb-5">
        <label htmlFor="section-select" className="text-xs text-gray-400 mb-1 block">{p.chooseSection}</label>
        <select id="section-select" value={key} onChange={e => setKey(e.target.value)} className={adminInputCls}>
          {GROUPS.map(g => (
            <optgroup key={g} label={p.groups[g]}>
              {SITE_SECTIONS.filter(s => s.group === g).map(s => (
                <option key={s.key} value={s.key}>{sectionLabel(s, t)} ({counts.get(s.key) ?? 0})</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      <nav className="hidden md:block space-y-5" aria-label={p.chooseSection}>
        {GROUPS.map(g => (
          <div key={g}>
            <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">{p.groups[g]}</p>
            <ul className="space-y-1">
              {SITE_SECTIONS.filter(s => s.group === g).map(s => (
                <li key={s.key}>
                  <button type="button" onClick={() => setKey(s.key)} aria-current={s.key === key ? 'true' : undefined}
                    className={`w-full min-h-10 px-3 rounded-lg text-left text-sm flex items-center gap-2 transition-colors
                      ${s.key === key ? 'bg-[#d4af37]/15 text-[#d4af37] font-semibold' : 'text-gray-300 hover:bg-white/5 hover:text-white'}`}>
                    <span className="truncate">{sectionLabel(s, t)}</span>
                    <span className="ml-auto text-xs opacity-70">{counts.get(s.key) ?? 0}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <section aria-labelledby="section-title">
        <div className="flex flex-wrap items-end gap-3 mb-4">
          <div className="min-w-0">
            <h1 id="section-title" className="text-xl md:text-2xl font-serif font-bold">{sectionLabel(section, t)}</h1>
            <p className="text-xs text-gray-400 mt-1">
              {fmt(p.count, { n: String(photos.length), max: String(section.max) })} · {p.dropHint}
            </p>
          </div>
          <div className="ml-auto">
            <input ref={inputRef} id="photo-upload" type="file" accept="image/*" multiple={!single} className="sr-only"
              disabled={busy || full} onChange={e => onFiles(e.target.files)} />
            <label htmlFor="photo-upload"
              className={`btn btn-primary cursor-pointer ${busy || full ? 'opacity-50 pointer-events-none' : ''}`}>
              <Upload size={18} aria-hidden />
              {busy ? fmt(p.uploading, { n: String(progress.n), total: String(progress.total) }) : single && photos.length ? p.replace : p.upload}
            </label>
          </div>
        </div>

        {full && <p className="text-sm text-amber-300 mb-4">{p.full}</p>}

        {freshHere.length > 0 && (
          <div className="mb-5 rounded-2xl border border-[#25D366]/40 bg-[#25D366]/10 p-4 flex flex-wrap items-center gap-3">
            <p className="text-sm font-semibold">{p.shareNew}</p>
            <div className="ml-auto">
              <ShareButton urls={freshHere} text={`${p.shareText}\n${seeMore}`} />
            </div>
          </div>
        )}

        {photos.length === 0 ? (
          <>
            <p className="text-sm text-gray-300 mb-4">{p.usingDefaults}</p>
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {section.defaults.map((src, i) => (
                <li key={`${src}-${i}`} className="relative rounded-xl overflow-hidden border border-white/10 opacity-70">
                  <img src={src} alt="" className="w-full aspect-square object-cover" />
                  <span className="absolute top-2 left-2 text-xs px-2 py-0.5 rounded-full bg-black/70 text-gray-200">{p.builtIn}</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <ul className={`grid gap-4 ${section.captions ? 'sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
            {photos.map((img, i) => (
              <PhotoCard
                key={img.id}
                img={img}
                captions={section.captions}
                shareText={`${imageText(img, lang).title || p.shareText}\n${seeMore}`}
                canMoveUp={i > 0}
                canMoveDown={i < photos.length - 1}
                onMove={dir => move(i, dir)}
                onDelete={() => remove(img)}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function PhotoCard({ img, captions, shareText, canMoveUp, canMoveDown, onMove, onDelete }: {
  img: SiteImage
  captions: boolean
  shareText: string
  canMoveUp: boolean
  canMoveDown: boolean
  onMove: (dir: -1 | 1) => void
  onDelete: () => void
}) {
  const { t } = useLanguage()
  const p = t.admin.photos
  const iconBtn = 'min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg border border-white/10 text-gray-300 hover:text-white hover:border-white/25 disabled:opacity-30'

  return (
    <li className="rounded-2xl border border-white/10 bg-[#1a0b2e] overflow-hidden">
      <img src={img.url} alt={img.title_en} loading="lazy" className="w-full aspect-[4/3] object-cover" />
      <div className="p-3 space-y-3">
        <div className="flex flex-wrap gap-2">
          <ShareButton urls={[img.url]} text={shareText} compact />
          {(canMoveUp || canMoveDown) && (
            <>
              <button type="button" onClick={() => onMove(-1)} disabled={!canMoveUp} aria-label={p.moveUp} title={p.moveUp} className={iconBtn}>
                <ArrowUp size={16} aria-hidden />
              </button>
              <button type="button" onClick={() => onMove(1)} disabled={!canMoveDown} aria-label={p.moveDown} title={p.moveDown} className={iconBtn}>
                <ArrowDown size={16} aria-hidden />
              </button>
            </>
          )}
          <button type="button" onClick={onDelete} aria-label={p.delete} title={p.delete} className={`${iconBtn} ml-auto hover:text-red-300`}>
            <Trash2 size={16} aria-hidden />
          </button>
        </div>
        {captions && <CaptionEditor img={img} />}
      </div>
    </li>
  )
}

function CaptionEditor({ img }: { img: SiteImage }) {
  const { t } = useLanguage()
  const p = t.admin.photos
  const { toast } = useToast()
  const initial = { title_en: img.title_en, title_tr: img.title_tr, description_en: img.description_en, description_tr: img.description_tr }
  const [text, setText] = useState(initial)
  const [saving, setSaving] = useState(false)
  const dirty = (Object.keys(initial) as (keyof typeof initial)[]).some(k => text[k] !== initial[k])

  const save = async () => {
    setSaving(true)
    try {
      await updatePhotoText(img.id, text)
      await reloadPhotos()
      toast(p.saved, 'success')
    } catch (e) {
      toast(fmt(p.failed, { error: errText(e) }), 'error')
    } finally {
      setSaving(false)
    }
  }

  const field = (k: keyof typeof initial, label: string) => (
    <div>
      <label htmlFor={`${img.id}-${k}`} className="text-xs text-gray-400 mb-1 block">{label}</label>
      <input id={`${img.id}-${k}`} value={text[k]} maxLength={k.startsWith('title') ? 80 : 200}
        onChange={e => setText(s => ({ ...s, [k]: e.target.value }))} className={`${adminInputCls} py-2.5`} />
    </div>
  )

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        {field('title_en', p.titleEn)}
        {field('title_tr', p.titleTr)}
      </div>
      {field('description_en', p.descEn)}
      {field('description_tr', p.descTr)}
      <button type="button" onClick={save} disabled={!dirty || saving} className="btn btn-secondary w-full">{p.save}</button>
    </div>
  )
}

/**
 * Shares photos to WhatsApp: the system share sheet with the photo files where the browser supports it
 * (phones), otherwise a wa.me link with the text and the photo's address.
 */
function ShareButton({ urls, text, compact }: { urls: string[]; text: string; compact?: boolean }) {
  const { t } = useLanguage()
  const p = t.admin.photos
  const { toast } = useToast()
  const [tapAgain, setTapAgain] = useState(false)
  const [working, setWorking] = useState(false)
  const cls = `btn btn-whatsapp ${compact ? 'flex-1 px-3 text-sm' : ''}`
  const label = tapAgain ? p.shareAgain : p.share

  if (!canShareFiles()) {
    return (
      <a href={whatsAppTextShareUrl(text, urls[0])} target="_blank" rel="noopener noreferrer" className={cls}>
        <MessageCircle size={16} aria-hidden /> {label}
      </a>
    )
  }

  const share = async () => {
    setWorking(true)
    try {
      const outcome = await sharePhotos(urls, text)
      setTapAgain(outcome === 'tap-again')
    } catch (e) {
      toast(fmt(p.failed, { error: errText(e) }), 'error')
    } finally {
      setWorking(false)
    }
  }

  return (
    <button type="button" onClick={share} disabled={working} className={cls}>
      <MessageCircle size={16} aria-hidden /> {label}
    </button>
  )
}
