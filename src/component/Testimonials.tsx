import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PenLine, Star } from 'lucide-react'
import { fmt, useLanguage } from '../lib/languageContext'
import { SERVICE_IDS } from '../lib/bookingSlots'
import { fetchApprovedTestimonials, submitTestimonial, type Testimonial } from '../lib/testimonials'
import { useToast } from './useToast'
import KvkkConsent from './KvkkConsent'

const COLORS = ['#ec4899', '#d4af37', '#a855f7', '#3b82f6', '#10b981', '#f472b6']

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase()).join('')

type Card = { key: string; name: string; rating: number; text: string; service: string }

export default function Testimonials() {
  const { t: tr } = useLanguage()
  const [approved, setApproved] = useState<Testimonial[]>([])
  const [formOpen, setFormOpen] = useState(false)

  useEffect(() => {
    fetchApprovedTestimonials()
      .then(setApproved)
      .catch(err => console.warn('Reviews not loaded; showing the built-in ones.', err))
  }, [])

  // Only real, approved reviews: an empty state invites the first one instead of showing samples.
  const cards: Card[] = approved.map(r => ({ key: r.id, name: r.name, rating: r.rating, text: r.text, service: r.service }))

  return (
    <section className="py-14 md:py-20 bg-[#0b0615] relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,#4c1d95,transparent_65%)] opacity-30" />

      <div className="relative max-w-6xl mx-auto px-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-6 md:mb-12"
        >
          <p className="eyebrow mb-2">{tr.testimonials.eyebrow}</p>
          <h2 className="text-3xl md:text-5xl font-extrabold font-serif">{tr.testimonials.title}</h2>
        </motion.div>

        {cards.length === 0 && (
          <p className="text-center text-gray-300 text-sm max-w-md mx-auto leading-relaxed">{tr.testimonials.empty}</p>
        )}

        <div className="rail">
          {cards.map((c, i) => {
            const color = COLORS[i % COLORS.length]
            return (
              <motion.div
                key={c.key}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(i, 3) * 0.12, duration: 0.4 }}
                className="bg-[#1a0b2e] border border-white/8 rounded-2xl p-5 md:p-6
                  hover:border-white/20 hover:-translate-y-1 hover:shadow-xl
                  transition-all duration-300 group flex flex-col"
              >
                <div className="flex gap-0.5 mb-4" role="img" aria-label={fmt(tr.testimonials.stars, { n: String(c.rating) })}>
                  {Array.from({ length: c.rating }).map((_, j) => (
                    <span key={j} className="text-[#d4af37] text-sm" aria-hidden>★</span>
                  ))}
                </div>

                <p className="text-gray-300 text-sm leading-relaxed italic flex-1">"{c.text}"</p>

                <div className="mt-5 flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-black font-bold text-sm shrink-0 transition-transform duration-300 group-hover:scale-110"
                    style={{ background: `linear-gradient(135deg, ${color}, #d4af37)` }}
                    aria-hidden
                  >
                    {initials(c.name)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{c.name}</p>
                    {c.service && <p className="text-xs text-gray-400">{c.service}</p>}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        <div className="text-center mt-8">
          <button type="button" onClick={() => setFormOpen(o => !o)} aria-expanded={formOpen} className="btn btn-secondary">
            <PenLine size={18} aria-hidden /> {tr.testimonials.leave}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {formOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <ReviewForm onDone={() => setFormOpen(false)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}

const inputCls = `w-full px-4 py-3 rounded-xl bg-[#2a1245] text-white text-sm placeholder-gray-400 border border-white/10
  focus:outline-none focus:ring-2 focus:ring-[#d4af37]/50 focus:border-[#d4af37]/40`

function ReviewForm({ onDone }: { onDone: () => void }) {
  const { t, lang } = useLanguage()
  const r = t.testimonials
  const { toast } = useToast()
  const [name, setName] = useState('')
  const [service, setService] = useState('')
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [kvkk, setKvkk] = useState(false)
  const [sending, setSending] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!kvkk || text.trim().length < 10) return
    setSending(true)
    try {
      await submitTestimonial({
        name: name.trim(),
        text: text.trim(),
        rating,
        lang,
        service: service ? t.services[service as keyof typeof t.services].name : '',
      })
      toast(r.thanks, 'success')
      onDone()
    } catch (err) {
      console.warn('Review not sent:', err)
      toast(r.failed, 'error')
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 max-w-xl mx-auto rounded-2xl border border-white/10 bg-[#1a0b2e] p-5 md:p-6 space-y-4 text-left">
      <h3 className="text-lg font-serif font-bold">{r.formTitle}</h3>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="review-name" className="text-sm text-gray-300 mb-1.5 block">{r.name}</label>
          <input id="review-name" required maxLength={60} value={name} onChange={e => setName(e.target.value)}
            placeholder={r.namePlaceholder} autoComplete="given-name" className={inputCls} />
        </div>
        <div>
          <label htmlFor="review-service" className="text-sm text-gray-300 mb-1.5 block">{r.service}</label>
          <select id="review-service" value={service} onChange={e => setService(e.target.value)} className={inputCls}>
            <option value="">{r.serviceAny}</option>
            {SERVICE_IDS.map(id => <option key={id} value={id}>{t.services[id].name}</option>)}
          </select>
        </div>
      </div>

      <fieldset>
        <legend className="text-sm text-gray-300 mb-1.5">{r.rating}</legend>
        <div className="flex gap-1" role="radiogroup">
          {[1, 2, 3, 4, 5].map(n => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} onClick={() => setRating(n)}
              aria-label={fmt(r.stars, { n: String(n) })}
              className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg hover:bg-white/5">
              <Star size={24} aria-hidden className={n <= rating ? 'fill-[#d4af37] text-[#d4af37]' : 'text-gray-400'} />
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="review-text" className="text-sm text-gray-300 mb-1.5 block">{r.text}</label>
        <textarea id="review-text" required minLength={10} maxLength={600} rows={4} value={text}
          onChange={e => setText(e.target.value)} placeholder={r.textPlaceholder} className={`${inputCls} resize-none`} />
      </div>

      <KvkkConsent checked={kvkk} onChange={setKvkk} />

      <button type="submit" disabled={sending} className="btn btn-primary w-full">
        {sending ? t.common.sending : r.submit}
      </button>
    </form>
  )
}
