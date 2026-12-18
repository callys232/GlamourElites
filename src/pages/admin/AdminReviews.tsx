import { useCallback, useEffect, useState } from 'react'
import { Eye, EyeOff, Star, Trash2 } from 'lucide-react'
import { addTestimonial, deleteTestimonial, listAllTestimonials, setTestimonialVisible } from '../../lib/adminReviews'
import type { Testimonial } from '../../lib/testimonials'
import { SERVICE_IDS } from '../../lib/bookingSlots'
import { fmt, useLanguage, type Lang } from '../../lib/languageContext'
import { useToast } from '../../component/useToast'
import { adminInputCls, timeAgo } from './ui'

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e))

export default function AdminReviews() {
  const { t, lang } = useLanguage()
  const r = t.admin.reviews
  const { toast } = useToast()
  const [reviews, setReviews] = useState<Testimonial[]>([])
  const [loaded, setLoaded] = useState(false)

  const load = useCallback(() => {
    listAllTestimonials()
      .then(list => { setReviews(list); setLoaded(true) })
      .catch(e => toast(fmt(r.failed, { error: errText(e) }), 'error'))
  }, [toast, r.failed])
  useEffect(load, [load])

  const run = async (fn: () => Promise<void>) => {
    try {
      await fn()
      load()
    } catch (e) {
      toast(fmt(r.failed, { error: errText(e) }), 'error')
    }
  }

  const pending = reviews.filter(x => !x.visible)
  const live = reviews.filter(x => x.visible)

  const card = (x: Testimonial) => (
    <li key={x.id} className={`rounded-2xl border bg-[#1a0b2e] p-4 ${x.visible ? 'border-white/10' : 'border-[#d4af37]/30'}`}>
      <div className="flex items-start gap-3">
        <div className="min-w-0">
          <p className="font-semibold">{x.name}</p>
          <p className="text-xs text-gray-400">
            {[x.service, x.lang.toUpperCase(), timeAgo(x.created_at, lang)].filter(Boolean).join(' · ')}
          </p>
        </div>
        <span className="ml-auto text-[#d4af37] text-sm shrink-0" aria-label={fmt(t.testimonials.stars, { n: String(x.rating) })}>
          {'★'.repeat(x.rating)}
        </span>
      </div>
      <p className="mt-3 text-sm text-gray-200 whitespace-pre-wrap">{x.text}</p>
      <div className="mt-3 flex gap-2">
        {x.visible ? (
          <button type="button" onClick={() => run(() => setTestimonialVisible(x.id, false))} className="btn btn-secondary flex-1">
            <EyeOff size={16} aria-hidden /> {r.hide}
          </button>
        ) : (
          <button type="button" onClick={() => run(() => setTestimonialVisible(x.id, true))} className="btn btn-primary flex-1">
            <Eye size={16} aria-hidden /> {r.approve}
          </button>
        )}
        <button type="button" aria-label={r.delete} title={r.delete}
          onClick={() => window.confirm(r.deleteConfirm) && run(() => deleteTestimonial(x.id))}
          className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-xl border border-white/10 text-gray-400 hover:text-red-300">
          <Trash2 size={16} aria-hidden />
        </button>
      </div>
    </li>
  )

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="space-y-8">
        <section>
          <h2 className="text-lg font-serif font-bold mb-3">{r.pending} <span className="text-gray-400 text-sm font-sans">({pending.length})</span></h2>
          {loaded && pending.length === 0 ? <p className="text-sm text-gray-400">{r.empty}</p> : (
            <ul className="grid gap-3 md:grid-cols-2">{pending.map(card)}</ul>
          )}
        </section>
        <section>
          <h2 className="text-lg font-serif font-bold mb-1">{r.live} <span className="text-gray-400 text-sm font-sans">({live.length})</span></h2>
          {live.length === 0 && <p className="text-sm text-gray-400 mb-3">{r.builtInNote}</p>}
          <ul className="grid gap-3 md:grid-cols-2">{live.map(card)}</ul>
        </section>
      </div>
      <AddReview onAdded={load} />
    </div>
  )
}

function AddReview({ onAdded }: { onAdded: () => void }) {
  const { t, lang } = useLanguage()
  const r = t.admin.reviews
  const { toast } = useToast()
  const [name, setName] = useState('')
  const [service, setService] = useState('')
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [reviewLang, setReviewLang] = useState<Lang>(lang)
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      await addTestimonial({
        name: name.trim(),
        text: text.trim(),
        rating,
        lang: reviewLang,
        service: service ? t.services[service as keyof typeof t.services].name : '',
      })
      setName(''); setText(''); setService(''); setRating(5)
      toast(r.added, 'success')
      onAdded()
    } catch (err) {
      toast(fmt(r.failed, { error: errText(err) }), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-white/10 bg-[#1a0b2e] p-4 md:p-5 space-y-3 h-fit lg:sticky lg:top-32">
      <p className="font-semibold">{r.add}</p>
      <p className="text-xs text-gray-400 -mt-2">{r.addHint}</p>
      <div>
        <label htmlFor="rv-name" className="text-xs text-gray-400 mb-1 block">{r.name}</label>
        <input id="rv-name" required maxLength={60} value={name} onChange={e => setName(e.target.value)} className={adminInputCls} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="rv-service" className="text-xs text-gray-400 mb-1 block">{r.service}</label>
          <select id="rv-service" value={service} onChange={e => setService(e.target.value)} className={adminInputCls}>
            <option value="">–</option>
            {SERVICE_IDS.map(id => <option key={id} value={id}>{t.services[id].name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="rv-lang" className="text-xs text-gray-400 mb-1 block">{r.lang}</label>
          <select id="rv-lang" value={reviewLang} onChange={e => setReviewLang(e.target.value as Lang)} className={adminInputCls}>
            <option value="en">English</option>
            <option value="tr">Türkçe</option>
          </select>
        </div>
      </div>
      <fieldset>
        <legend className="text-xs text-gray-400 mb-1">{r.rating}</legend>
        <div className="flex" role="radiogroup">
          {[1, 2, 3, 4, 5].map(n => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} onClick={() => setRating(n)}
              aria-label={fmt(t.testimonials.stars, { n: String(n) })}
              className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg hover:bg-white/5">
              <Star size={22} aria-hidden className={n <= rating ? 'fill-[#d4af37] text-[#d4af37]' : 'text-gray-400'} />
            </button>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="rv-text" className="text-xs text-gray-400 mb-1 block">{r.text}</label>
        <textarea id="rv-text" required minLength={10} maxLength={600} rows={4} value={text}
          onChange={e => setText(e.target.value)} className={`${adminInputCls} resize-none`} />
      </div>
      <button type="submit" disabled={busy} className="btn btn-primary w-full">{r.save}</button>
    </form>
  )
}
