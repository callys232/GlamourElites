import { motion, useScroll, useTransform } from 'framer-motion'
import { Link } from 'react-router-dom'
import { fmt, useLanguage } from '../lib/languageContext'
import { BUSINESS } from '../lib/config'
import ParticleBg from './ParticleBg'
import { useSectionUrls } from '../lib/siteImages'

const DEFAULT_PHOTO = ['/makeup.png']

/**
 * Phones: full-width photo first, then headline and two side-by-side CTAs — all within the first screen.
 * Desktop: photo left, glass text card right.
 */
export default function Hero() {
  const { t } = useLanguage()
  const [photo] = useSectionUrls('hero', DEFAULT_PHOTO)
  // Founding year and client count appear only once the owner sets them in .env.
  const { foundedYear: year, clientCount: count } = BUSINESS
  const trust = [count && fmt(t.hero.trustClients, { count }), t.hero.trustConfirm].filter(Boolean).join(' · ')
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 600], [0, 35])
  const fade = useTransform(scrollY, [0, 400], [1, 0])

  return (
    <section
      className="relative md:min-h-[92svh] flex items-center text-white overflow-hidden"
      aria-label={t.hero.aria}
    >
      {/* Ambient backdrop */}
      <div className="absolute inset-0 bg-[#0c0000]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,#6b21a84d,transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,#4c1d9540,transparent_60%)]" />
      <ParticleBg opacity={0.7} />

      <div className="relative z-10 w-full max-w-7xl mx-auto md:px-8 grid md:grid-cols-2 md:gap-14 items-center md:py-0">

        {/* Image */}
        <motion.div style={{ y }} className="md:flex md:justify-start">
          <div className="relative group">
            <div className="hidden md:block absolute -inset-5 bg-gradient-to-tr from-purple-600/25 via-transparent to-[#d4af37]/15
              blur-3xl rounded-full transition-all duration-500 group-hover:scale-110" />

            <img
              src={photo}
              alt={t.hero.imageAlt}
              fetchPriority="high"
              className="relative w-full h-[38svh] min-h-[240px] object-cover
                md:h-auto md:min-h-0 md:max-w-[400px] md:rounded-2xl md:shadow-2xl md:border md:border-white/10
                transition-transform duration-500 ease-out md:group-hover:scale-[1.03]"
            />
            {/* Phones: fade the photo into the page instead of a hard edge */}
            <div className="md:hidden absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0c0000] to-transparent" />

            {(year || count) && <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
              className="absolute left-5 bottom-3 md:left-auto md:-bottom-4 md:-right-4 bg-[#1a0b2e]/95 border border-[#d4af37]/40
                px-3.5 py-2 rounded-xl shadow-xl backdrop-blur-sm"
            >
              {year && <p className="text-xs text-[#d4af37] font-semibold tracking-widest uppercase">{fmt(t.hero.badgeTop, { year })}</p>}
              {count && <p className="text-white text-xs font-bold">{fmt(t.hero.badgeBottom, { count })}</p>}
            </motion.div>}
          </div>
        </motion.div>

        {/* Text */}
        <motion.div
          style={{ opacity: fade }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="px-5 pt-4 pb-8 md:p-8 text-center md:text-left
            md:backdrop-blur-xl md:bg-white/[0.04] md:border md:border-white/10 md:rounded-2xl md:shadow-xl"
        >
          <p className="eyebrow mb-3">{t.hero.eyebrow}</p>
          <h1 className="text-[2.5rem] leading-[1.05] md:text-5xl md:leading-tight font-extrabold font-serif">
            {t.hero.titleBefore}{' '}
            <span className="shimmer-text">{t.hero.titleAccent}</span>
          </h1>
          <p className="mt-3 md:mt-4 text-gray-300 text-base leading-relaxed max-w-sm mx-auto md:mx-0">
            {t.hero.subtitle}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 md:flex">
            <Link to="/book" className="btn btn-primary">{t.hero.book}</Link>
            <Link to="/gallery" className="btn btn-secondary">{t.hero.work}</Link>
          </div>

          <p className="mt-4 text-xs text-gray-400 tracking-wide">{trust}</p>
        </motion.div>
      </div>

      {/* Scroll cue (desktop only — on phones the next section already peeks in) */}
      <motion.div
        style={{ opacity: fade }}
        className="hidden md:flex absolute bottom-6 left-1/2 -translate-x-1/2 flex-col items-center gap-1"
        aria-hidden
      >
        <p className="text-xs text-gray-400 tracking-widest uppercase">{t.common.scroll}</p>
        <motion.div
          animate={{ y: [0, 5, 0] }}
          transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
          className="w-0.5 h-5 bg-gradient-to-b from-[#d4af37] to-transparent rounded-full"
        />
      </motion.div>
    </section>
  )
}
