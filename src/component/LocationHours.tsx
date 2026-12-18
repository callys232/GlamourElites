import { useState } from 'react'
import { motion } from 'framer-motion'
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { BUSINESS, MAPS_EMBED_URL, MAPS_URL, buildWhatsAppUrl } from '../lib/config'
import { getIstanbulWeekday } from '../lib/bookingSlots'
import { hoursRows, hoursSummary } from '../lib/hoursText'
import { useLanguage } from '../lib/languageContext'

export default function LocationHours() {
  const { t } = useLanguage()
  const [copied, setCopied] = useState(false)

  const hours = hoursRows(t)
  const today = getIstanbulWeekday()

  const contacts = [
    { icon: MapPin, label: t.common.location, value: BUSINESS.address,      href: MAPS_URL },
    { icon: Phone, label: t.common.phone,    value: BUSINESS.phoneDisplay, href: BUSINESS.phoneHref },
    { icon: Mail, label: t.common.email,    value: BUSINESS.email,        href: `mailto:${BUSINESS.email}` },
    { icon: Clock, label: t.common.hours,    value: hoursSummary(t),       href: null },
  ]

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(BUSINESS.address)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard can be blocked (e.g. insecure context); nothing useful to show.
    }
  }

  const waUrl = buildWhatsAppUrl(t.whatsappMsg.directions)

  return (
    <section className="py-16 md:py-24 bg-[#0b0615] relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,#4c1d95,transparent_65%)] opacity-20" />

      <div className="relative max-w-6xl mx-auto px-5">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-14"
        >
          <p className="eyebrow mb-3">{t.location.eyebrow}</p>
          <h2 className="text-3xl md:text-5xl font-extrabold font-serif">
            {t.location.titleBefore} <span className="shimmer-text">{t.location.titleAccent}</span>
          </h2>
          <p className="text-gray-400 mt-4 text-sm max-w-md mx-auto">
            {t.location.subtitle}
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 items-start">

          {/* Left — map + contact */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="space-y-4"
          >
            {/* Embedded Map */}
            <div className="relative rounded-2xl overflow-hidden border border-white/8 h-60 bg-[#1a0b2e] group
              hover:border-white/20 transition-all duration-300">
              <iframe
                title={t.location.mapTitle}
                src={MAPS_EMBED_URL}
                loading="lazy"
                className="w-full h-full border-0 opacity-80 group-hover:opacity-100 transition-opacity duration-300"
              />
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-3 right-3 inline-flex items-center min-h-11 px-4 rounded-xl text-sm font-semibold
                  bg-[#1a0b2e]/90 backdrop-blur-md border border-[#d4af37]/40 text-[#d4af37]
                  hover:bg-[#d4af37] hover:text-black transition-all duration-200 active:scale-95"
              >
                {t.location.openMaps}
              </a>
            </div>

            {/* Contact cards */}
            {contacts.map((c, i) => (
              <motion.div
                key={c.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.35 }}
              >
                {c.href ? (
                  <a
                    href={c.href}
                    target={c.href.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 bg-[#1a0b2e] border border-white/8 rounded-xl p-4
                      hover:border-[#d4af37]/30 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#d4af37]/8
                      transition-all duration-300 group"
                  >
                    <c.icon size={20} aria-hidden className="shrink-0 text-[#d4af37] group-hover:scale-110 transition-transform duration-200" />
                    <div>
                      <p className="text-xs text-gray-400 tracking-wider uppercase">{c.label}</p>
                      <p className="text-white text-sm font-medium mt-0.5">{c.value}</p>
                    </div>
                  </a>
                ) : (
                  <div className="flex items-center gap-4 bg-[#1a0b2e] border border-white/8 rounded-xl p-4">
                    <c.icon size={20} aria-hidden className="shrink-0 text-[#d4af37]" />
                    <div>
                      <p className="text-xs text-gray-400 tracking-wider uppercase">{c.label}</p>
                      <p className="text-white text-sm font-medium mt-0.5">{c.value}</p>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}

            {/* Copy address + WhatsApp */}
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={copyAddress}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold
                  border border-white/12 text-white hover:bg-white/6 hover:border-white/22 transition-all duration-200"
              >
                {copied ? (
                  <>
                    <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-green-400">{t.location.copied}</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    {t.location.copy}
                  </>
                )}
              </motion.button>
              <motion.a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold
                  bg-[#25D366] text-black hover:bg-[#20b856] transition-all duration-200"
              >
                <MessageCircle size={18} aria-hidden /> {t.location.directions}
              </motion.a>
            </div>
          </motion.div>

          {/* Right — hours table */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-[#1a0b2e] border border-white/8 rounded-2xl overflow-hidden relative"
          >
            {/* Top shimmer */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d4af37]/50 to-transparent" />

            <div className="p-6 pb-4">
              <h3 className="font-extrabold text-lg font-serif mb-1">{t.location.hoursTitle}</h3>
              <p className="text-xs text-gray-400">{t.hours.timezone}</p>
            </div>

            <div className="divide-y divide-white/5">
              {hours.map((h, i) => {
                const isToday = h.day === today
                return (
                  <motion.div
                    key={h.name}
                    initial={{ opacity: 0, x: 12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06, duration: 0.3 }}
                    whileHover={{ backgroundColor: 'rgba(255,255,255,0.025)' }}
                    className={`flex items-center justify-between px-6 py-3.5 transition-colors duration-150 ${
                      isToday ? 'bg-[#d4af37]/8' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {isToday && (
                        <motion.div
                          animate={{ scale: [1, 1.3, 1] }}
                          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                          className="w-1.5 h-1.5 rounded-full bg-[#d4af37]"
                        />
                      )}
                      <span
                        className={`text-sm font-medium ${isToday ? 'text-[#d4af37] font-bold' : 'text-gray-300'}`}
                      >
                        {h.name}
                        {isToday && <span className="text-xs ml-1.5 text-[#d4af37]/70">{t.common.today}</span>}
                      </span>
                    </div>
                    <span className={`text-xs ${isToday ? 'text-[#d4af37] font-semibold' : 'text-gray-400'}`}>
                      {h.time}
                    </span>
                  </motion.div>
                )
              })}
            </div>

            <div className="p-6 pt-4">
              <div className="flex items-center gap-2 p-3.5 rounded-xl bg-[#d4af37]/8 border border-[#d4af37]/20">
                <span className="text-lg">💡</span>
                <p className="text-xs text-gray-300 leading-relaxed">
                  {t.location.tip}
                </p>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
