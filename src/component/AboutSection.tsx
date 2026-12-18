import { motion } from 'framer-motion'
import { fmt, useLanguage } from '../lib/languageContext'
import { BUSINESS } from '../lib/config'
import { SERVICE_IDS } from '../lib/bookingSlots'
import { useSectionUrls } from '../lib/siteImages'

const DEFAULT_PHOTO = ['/makeup.png']

const VALUE_STYLE = [
  { icon: '✦', color: '#d4af37' },
  { icon: '◈', color: '#a855f7' },
  { icon: '❋', color: '#ec4899' },
  { icon: '◉', color: '#3b82f6' },
]

export default function AboutSection() {
  const { t } = useLanguage()
  const [photo] = useSectionUrls('about', DEFAULT_PHOTO)
  const values = VALUE_STYLE.map((v, i) => ({ ...v, ...t.about.values[i] }))
  // Only facts: the year and client count show once the owner sets them in .env.
  const stats = [
    BUSINESS.foundedYear && { value: BUSINESS.foundedYear, label: t.about.stats.founded },
    BUSINESS.clientCount && { value: BUSINESS.clientCount, label: t.about.stats.clients },
    { value: String(SERVICE_IDS.length), label: t.about.stats.services },
    { value: 'EN · TR', label: t.about.stats.languages },
  ].filter((s): s is { value: string; label: string } => Boolean(s))

  return (
    <section id="about" className="py-16 md:py-24 bg-[#0c0000] relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_left,#4c1d95,transparent_60%)] opacity-20" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_right,#1a0b2e,transparent_55%)] opacity-50" />

      <div className="relative max-w-7xl mx-auto px-5">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <p className="eyebrow mb-3">{t.about.eyebrow}</p>
          <h2 className="text-3xl md:text-5xl font-extrabold font-serif leading-tight">
            {t.about.titleBefore}{' '}
            <span className="shimmer-text">{t.about.titleAccent}</span>
          </h2>
          <p className="text-gray-400 mt-4 text-sm max-w-xl mx-auto leading-relaxed">
            {t.about.intro}
          </p>
        </motion.div>

        {/* Two-col: image + text */}
        <div className="grid md:grid-cols-2 gap-10 md:gap-12 items-center mb-14 md:mb-20">

          {/* Left — story image */}
          <motion.div
            initial={{ opacity: 0, x: -32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="relative group"
          >
            <div className="absolute -inset-4 bg-gradient-to-tr from-purple-600/20 via-transparent to-[#d4af37]/15 blur-3xl rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative rounded-3xl overflow-hidden border border-white/8 group-hover:border-white/20 transition-all duration-400 shadow-2xl">
              <img
                src={photo}
                alt={t.about.imageAlt}
                className="w-full aspect-[4/3] object-cover group-hover:scale-105 transition-transform duration-600 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

              {/* Floating tag */}
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
                className="absolute bottom-5 left-5 bg-[#1a0b2e]/90 backdrop-blur-md border border-[#d4af37]/40 px-4 py-2.5 rounded-xl"
              >
                <p className="text-xs text-[#d4af37] font-semibold tracking-widest uppercase">{t.about.tagPlace}</p>
                {BUSINESS.foundedYear && <p className="text-white text-xs font-bold mt-0.5">{fmt(t.about.tagEst, { year: BUSINESS.foundedYear })}</p>}
              </motion.div>
            </div>
          </motion.div>

          {/* Right — text */}
          <motion.div
            initial={{ opacity: 0, x: 32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="space-y-6"
          >
            <div>
              <div className="h-0.5 w-10 rounded-full bg-[#d4af37] mb-5" />
              <h3 className="text-2xl md:text-3xl font-extrabold font-serif leading-snug">
                {t.about.heading1}<br />{t.about.heading2}
              </h3>
            </div>

            <p className="text-gray-300 text-sm leading-relaxed">
              {t.about.p1}
            </p>
            <p className="text-gray-400 text-sm leading-relaxed">
              {t.about.p2}
            </p>

            {/* Mini stats */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              {stats.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.07 }}
                  whileHover={{ scale: 1.04, y: -2 }}
                  className="bg-[#1a0b2e] border border-white/8 rounded-xl p-4
                    hover:border-[#d4af37]/30 hover:shadow-lg hover:shadow-[#d4af37]/8
                    transition-all duration-300 cursor-default"
                >
                  <p className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-[#d4af37]">
                    {s.value}
                  </p>
                  <p className="text-gray-400 text-xs mt-0.5">{s.label}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Values grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <p className="eyebrow mb-2">{t.about.valuesEyebrow}</p>
          <h3 className="text-2xl md:text-3xl font-extrabold font-serif">{t.about.valuesTitle}</h3>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {values.map((v, i) => (
            <motion.div
              key={v.title}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              whileHover={{ y: -6, scale: 1.02 }}
              className="group relative bg-[#1a0b2e] border border-white/8 rounded-2xl p-4 sm:p-6 flex sm:block items-start gap-4
                hover:border-white/20 transition-all duration-300 cursor-default overflow-hidden"
              style={{
                boxShadow: '0 0 0 0 transparent',
              }}
            >
              {/* Glow on hover */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-400 rounded-2xl"
                style={{ background: `radial-gradient(circle at 50% 0%, ${v.color}, transparent 70%)` }}
              />

              {/* Top shimmer line */}
              <div
                className="absolute inset-x-0 top-0 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-400"
                style={{ background: `linear-gradient(90deg, transparent, ${v.color}80, transparent)` }}
              />

              <p className="text-2xl leading-none sm:mb-4 shrink-0 transition-transform duration-300 group-hover:scale-110 inline-block"
                style={{ color: v.color }}>
                {v.icon}
              </p>
              <div>
                <h4 className="text-white font-bold text-sm mb-1 sm:mb-2">{v.title}</h4>
                <p className="text-gray-400 text-sm sm:text-xs leading-relaxed">{v.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  )
}
