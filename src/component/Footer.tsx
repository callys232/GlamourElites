import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Camera, Globe, MessageCircle, Music2 } from 'lucide-react'
import { EmailNotConfiguredError, sendNewsletterEmail } from '../lib/emailService'
import { BUSINESS, buildWhatsAppUrl } from '../lib/config'
import { useLanguage } from '../lib/languageContext'
import KvkkConsent from './KvkkConsent'

type NewsletterStatus = 'idle' | 'loading' | 'success' | 'error' | 'unavailable'

export default function Footer() {
  const { t } = useLanguage()
  const [email,  setEmail]  = useState('')
  const [kvkk,   setKvkk]   = useState(false)
  const [status, setStatus] = useState<NewsletterStatus>('idle')

  // Only show social links that are actually configured in .env.
  const socials = [
    { name: 'Instagram', href: BUSINESS.socials.instagram, icon: Camera },
    { name: 'TikTok',    href: BUSINESS.socials.tiktok,    icon: Music2 },
    { name: 'WhatsApp',  href: buildWhatsAppUrl(t.whatsappMsg.hello), icon: MessageCircle },
    { name: 'Facebook',  href: BUSINESS.socials.facebook,  icon: Globe },
  ].filter(s => s.href)

  const navLinks = [
    { name: t.nav.home,     href: '/' },
    { name: t.nav.services, href: '/services' },
    { name: t.nav.gallery,  href: '/gallery' },
    { name: t.nav.shop,     href: '/shop' },
    { name: t.nav.contact,  href: '/contact' },
    { name: t.footer.privacy, href: '/kvkk' },
  ]

  const subscribe = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!email || !kvkk) return
    setStatus('loading')
    try {
      await sendNewsletterEmail(email)
      setStatus('success')
      setEmail('')
      setKvkk(false)
    } catch (err) {
      setStatus(err instanceof EmailNotConfiguredError ? 'unavailable' : 'error')
    }
  }

  return (
    <footer className="bg-[#1a0b2e] text-white pt-12 pb-6 border-t border-white/5">
      <div className="max-w-6xl mx-auto px-5 grid gap-10 sm:grid-cols-2 md:grid-cols-3">

        {/* Brand */}
        <section>
          <p className="font-serif text-xl font-extrabold tracking-wide shimmer-text mb-3">
            Glamour Elites
          </p>
          <p className="text-xs text-gray-300 leading-relaxed max-w-[200px]">{t.footer.tagline}</p>
          <div className="mt-5 flex gap-3">
            {socials.map(s => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.name}
                className="w-11 h-11 rounded-xl bg-white/6 flex items-center justify-center text-sm
                  hover:bg-[#d4af37]/20 hover:scale-110 hover:-translate-y-0.5
                  active:scale-95 transition-all duration-200 border border-white/8 hover:border-[#d4af37]/30"
              >
                <s.icon size={18} aria-hidden className="text-[#d4af37]" />
              </a>
            ))}
          </div>
        </section>

        {/* Newsletter */}
        <section>
          <h2 className="text-base font-semibold text-[#d4af37] mb-1">{t.footer.newsletter}</h2>
          <p className="text-xs text-gray-400 mb-4">{t.footer.newsletterDesc}</p>

          {status === 'success' ? (
            <div className="text-sm text-[#d4af37] flex items-center gap-2" role="status">
              <span className="text-base">✓</span>
              <span>{t.footer.subscribed}</span>
            </div>
          ) : (
            <form onSubmit={subscribe} className="flex flex-col gap-2.5">
              <label htmlFor="newsletter-email" className="sr-only">{t.footer.emailLabel}</label>
              <input
                id="newsletter-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder={t.footer.emailPlaceholder}
                className="min-h-11 px-4 py-2.5 rounded-xl bg-[#2a1245] text-white text-sm
                  placeholder-gray-400 border border-white/8
                  focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]/30
                  hover:border-white/16 transition-all duration-200"
              />
              <KvkkConsent checked={kvkk} onChange={setKvkk} kind="marketing" />
              {(status === 'error' || status === 'unavailable') && (
                <p className="text-red-400 text-xs" role="alert">
                  {status === 'unavailable' ? t.footer.unavailable : t.footer.error}
                </p>
              )}
              <button
                type="submit"
                disabled={status === 'loading'}
                className="min-h-11 py-2.5 rounded-xl bg-[#d4af37] text-black text-sm font-semibold
                  hover:bg-yellow-400 active:scale-95 disabled:opacity-60
                  shadow-md shadow-yellow-500/10 hover:shadow-lg
                  transition-all duration-200"
              >
                {status === 'loading' ? t.footer.subscribing : t.footer.subscribe}
              </button>
            </form>
          )}
        </section>

        {/* Navigation */}
        <nav aria-label={t.footer.nav}>
          <h2 className="text-base font-semibold text-[#d4af37] mb-3">{t.footer.explore}</h2>
          <ul>
            {navLinks.map(l => (
              <li key={l.href}>
                <Link
                  to={l.href}
                  className="group flex items-center gap-1.5 min-h-11 text-sm text-white/80
                    hover:text-[#d4af37] transition-colors duration-200"
                >
                  <span className="w-3 h-px bg-white/30 group-hover:bg-[#d4af37] group-hover:w-5 transition-all duration-200" />
                  {l.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Bottom bar */}
      <div className="mt-10 border-t border-white/8 pt-5 px-5 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="text-xs text-gray-400 tracking-wide">
          © {new Date().getFullYear()} Glamour Elites. {t.footer.rights}
        </p>
        <p className="text-xs text-gray-400 tracking-wide">{t.footer.motto}</p>
      </div>
    </footer>
  )
}
