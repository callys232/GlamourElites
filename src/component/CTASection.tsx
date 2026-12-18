import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useLanguage } from '../lib/languageContext'
import ParticleBg from './ParticleBg'

export default function CTASection() {
  const { t } = useLanguage()
  return (
    <section className="py-16 md:py-24 relative overflow-hidden bg-[#0c0000]">
      <div className="absolute inset-0 bg-gradient-to-r from-purple-950/40 via-transparent to-[#1a0b2e]/50" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#4c1d95,transparent_65%)] opacity-35" />
      <ParticleBg opacity={0.6} />

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="relative max-w-3xl mx-auto px-5 text-center"
      >
        <p className="eyebrow mb-4">{t.cta.eyebrow}</p>

        <h2 className="text-3xl md:text-5xl font-extrabold leading-tight font-serif">
          {t.cta.titleBefore}{' '}
          <span className="shimmer-text">{t.cta.titleAccent}</span>
        </h2>

        <p className="text-gray-300 mt-4 text-sm md:text-base max-w-md mx-auto leading-relaxed">
          {t.cta.subtitle}
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/book"
            className="btn-glow px-8 py-3.5 rounded-xl btn-primary
              text-black font-bold text-sm shadow-xl
              hover:shadow-2xl hover:-translate-y-1
              active:scale-95 transition-all duration-300"
          >
            {t.cta.book}
          </Link>
          <Link
            to="/gallery"
            className="px-8 py-3.5 rounded-xl border border-white/20 text-white font-semibold text-sm
              hover:bg-white/8 hover:border-white/35 hover:-translate-y-1
              active:scale-95 transition-all duration-300"
          >
            {t.cta.gallery}
          </Link>
        </div>

        <p className="mt-6 text-xs text-gray-400 tracking-widest uppercase">
          {t.cta.small}
        </p>
      </motion.div>
    </section>
  )
}
