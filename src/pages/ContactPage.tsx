import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, MapPin, MessageCircle } from 'lucide-react'
import { EmailNotConfiguredError, sendContactEmail } from '../lib/emailService'
import { BUSINESS, MAPS_URL, buildWhatsAppUrl } from '../lib/config'
import { useLanguage } from '../lib/languageContext'
import KvkkConsent from '../component/KvkkConsent'

type Form   = { name: string; email: string; subject: string; message: string }
type Status = 'idle' | 'loading' | 'success' | 'error' | 'unavailable'

const EMPTY: Form = { name: '', email: '', subject: '', message: '' }

const inputCls = `w-full px-4 py-3 rounded-xl bg-[#2a1245] text-white text-sm
  placeholder-gray-500 border border-white/8
  focus:outline-none focus:ring-2 focus:ring-[#d4af37]/50 focus:border-[#d4af37]/40
  hover:border-white/16 transition-all duration-200`
const labelCls = 'text-xs text-gray-400 mb-1.5 block'

export default function ContactPage() {
  const { t } = useLanguage()
  const [form,   setForm]   = useState<Form>(EMPTY)
  const [kvkk,   setKvkk]   = useState(false)
  const [status, setStatus] = useState<Status>('idle')

  const contacts = [
    { icon: MessageCircle, label: t.common.whatsapp, value: BUSINESS.phoneDisplay, href: buildWhatsAppUrl(t.whatsappMsg.hello) },
    { icon: Mail, label: t.common.email,    value: BUSINESS.email,        href: `mailto:${BUSINESS.email}` },
    { icon: MapPin, label: t.common.location, value: BUSINESS.address,      href: MAPS_URL },
  ]

  const handle = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!kvkk) return
    setStatus('loading')
    try {
      await sendContactEmail(form)
      setStatus('success')
      setForm(EMPTY)
      setKvkk(false)
    } catch (err) {
      setStatus(err instanceof EmailNotConfiguredError ? 'unavailable' : 'error')
    }
  }

  const whatsappUrl = buildWhatsAppUrl(
    form.name || form.message
      ? `${t.whatsappMsg.contact}\n\n*${t.whatsappMsg.name}:* ${form.name || '...'}\n*${t.whatsappMsg.message}:* ${form.message || '...'}`
      : t.whatsappMsg.contact,
  )

  return (
    <section className="min-h-screen bg-[#0c0000] text-white py-16 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,#4c1d95,transparent_65%)] opacity-30" />

      <div className="relative max-w-6xl mx-auto px-5">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <p className="eyebrow mb-2">{t.contact.eyebrow}</p>
          <h1 className="text-3xl md:text-5xl font-extrabold font-serif">{t.contact.title}</h1>
          <p className="text-gray-400 mt-3 text-sm max-w-sm mx-auto">{t.contact.subtitle}</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 items-start">

          {/* Contact info */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="space-y-5"
          >
            {contacts.map(c => (
              <a
                key={c.label}
                href={c.href}
                target={c.href.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer"
                className="flex items-center gap-4 bg-[#1a0b2e] border border-white/8 rounded-2xl p-5
                  hover:border-[#d4af37]/35 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#d4af37]/8
                  transition-all duration-300 group"
              >
                <c.icon size={22} aria-hidden className="shrink-0 text-[#d4af37] group-hover:scale-110 transition-transform duration-200" />
                <div>
                  <p className="text-xs text-gray-400">{c.label}</p>
                  <p className="text-white text-sm font-medium mt-0.5">{c.value}</p>
                </div>
              </a>
            ))}

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl
                bg-[#25D366] text-black font-bold text-sm
                hover:bg-[#20b856] hover:-translate-y-0.5 hover:shadow-lg
                active:scale-95 transition-all duration-200"
            >
              <MessageCircle size={20} aria-hidden />
              {t.contact.chatWhatsapp}
            </a>
          </motion.div>

          {/* Contact form */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-[#1a0b2e] border border-white/8 rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d4af37]/50 to-transparent" />

            {status === 'success' ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8"
                role="status"
              >
                <div className="text-5xl mb-4">💌</div>
                <h3 className="text-xl font-bold text-[#d4af37]">{t.contact.successTitle}</h3>
                <p className="text-gray-300 text-sm mt-2">{t.contact.successText}</p>
                <button
                  onClick={() => setStatus('idle')}
                  className="mt-5 px-6 py-2.5 rounded-xl border border-[#d4af37]/40 text-[#d4af37] text-sm
                    hover:bg-[#d4af37] hover:text-black transition-all duration-200 active:scale-95"
                >
                  {t.contact.another}
                </button>
              </motion.div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className={labelCls}>{t.contact.name}</label>
                    <input id="contact-name" name="name" value={form.name} onChange={handle} type="text" autoComplete="name"
                      placeholder={t.contact.namePlaceholder} required className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className={labelCls}>{t.contact.email}</label>
                    <input id="contact-email" name="email" value={form.email} onChange={handle} type="email" autoComplete="email"
                      placeholder={t.book.emailPlaceholder} required className={inputCls} />
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-subject" className={labelCls}>{t.contact.subject}</label>
                  <input id="contact-subject" name="subject" value={form.subject} onChange={handle} type="text"
                    placeholder={t.contact.subjectPlaceholder} className={inputCls} />
                </div>
                <div>
                  <label htmlFor="contact-message" className={labelCls}>{t.contact.message}</label>
                  <textarea
                    id="contact-message"
                    name="message" value={form.message} onChange={handle}
                    placeholder={t.contact.messagePlaceholder}
                    rows={5}
                    required
                    className={`${inputCls} resize-none`}
                  />
                </div>

                <KvkkConsent checked={kvkk} onChange={setKvkk} />

                {(status === 'error' || status === 'unavailable') && (
                  <p className="text-red-400 text-xs bg-red-950/40 border border-red-500/30 rounded-lg px-3 py-2" role="alert">
                    {status === 'unavailable' ? t.contact.unavailable : t.contact.error}
                  </p>
                )}

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  disabled={status === 'loading'}
                  className="w-full py-3.5 rounded-xl font-bold text-sm
                    btn-primary
                    shadow-lg hover:shadow-xl
                    disabled:opacity-60 transition-all duration-200 btn-glow"
                >
                  {status === 'loading' ? t.common.sending : t.contact.send}
                </motion.button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
