import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Clock } from 'lucide-react'
import { mockFashionServices } from '../mocks/mockFashion'
import { serviceFromPrice } from '../lib/bookingSlots'
import { fmt, useLanguage } from '../lib/languageContext'
import BookingModal from '../component/BookingModal'
import Pricing from '../component/Pricing'
import { firstImageUrl, useAllSiteImages } from '../lib/siteImages'

export default function ServicesPage() {
  const { t } = useLanguage()
  const photos = useAllSiteImages()
  const [modalOpen, setModal] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)

  const open = (id: string) => { setSelected(id); setModal(true) }
  const services = mockFashionServices.map(s => ({ ...s, ...t.services[s.id as keyof typeof t.services] }))

  return (
    <>
      <section className="bg-[#0c0000] text-white pt-12 md:pt-16 pb-16 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#4c1d95,transparent_60%)] opacity-25 pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-5">
          <motion.header initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
            <p className="eyebrow mb-2">{t.servicesPage.eyebrow}</p>
            <h1 className="text-3xl md:text-5xl font-extrabold font-serif">{t.servicesPage.title}</h1>
            <p className="text-gray-300 mt-3 text-sm md:text-base max-w-md mx-auto">{t.servicesPage.subtitle}</p>
          </motion.header>
        </div>

        {/* Sticky jump menu */}
        <nav
          aria-label={t.servicesPage.title}
          className="sticky top-[60px] z-30 bg-[#0c0000]/90 backdrop-blur-md border-y border-white/5 mb-10"
        >
          <div className="max-w-6xl mx-auto px-5 py-3 flex gap-2 overflow-x-auto scrollbar-hide">
            {services.map(s => (
              <Link key={s.id} to={`#${s.id}`} className="chip shrink-0 px-4 py-2 text-sm">{s.name}</Link>
            ))}
            <Link to="#pricing" className="chip shrink-0 px-4 py-2 text-sm text-[#d4af37]">{t.nav.pricing}</Link>
          </div>
        </nav>

        <div className="relative max-w-6xl mx-auto px-5 space-y-14 md:space-y-20">
          {services.map((service, i) => {
            const price = serviceFromPrice(service.id)
            return (
              <motion.article
                key={service.id}
                id={service.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.4 }}
                className={`scroll-mt-36 flex flex-col md:flex-row ${i % 2 ? 'md:flex-row-reverse' : ''} gap-6 md:gap-12 items-center`}
              >
                <div
                  className="w-full md:w-1/2 relative overflow-hidden rounded-2xl border border-white/10"
                  style={{ boxShadow: `0 8px 40px ${service.color}20` }}
                >
                  <img src={firstImageUrl(photos, `service:${service.id}`, service.images[0])} alt={service.name} loading="lazy"
                    className="w-full aspect-[4/3] object-cover hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />
                </div>

                <div className="w-full md:w-1/2">
                  <p className="text-xs uppercase tracking-widest font-semibold" style={{ color: service.color }}>{service.hint}</p>
                  <h2 className="text-2xl md:text-4xl font-extrabold font-serif mt-2">{service.name}</h2>
                  <p className="text-gray-300 mt-4 text-sm md:text-base leading-relaxed">{service.description}</p>

                  <div className="mt-5 flex flex-wrap gap-2 text-sm">
                    <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10 text-gray-200">
                      <Clock size={14} className="text-gray-400" aria-hidden />
                      {service.duration}
                    </span>
                    {price && (
                      <span className="px-3 py-1.5 rounded-full bg-[#d4af37]/10 border border-[#d4af37]/30 text-[#d4af37] font-semibold">
                        {fmt(t.book.from, { price })}
                      </span>
                    )}
                  </div>

                  <div className="mt-6 flex flex-col sm:flex-row gap-3">
                    <button type="button" onClick={() => open(service.id)} className="btn btn-primary">
                      {t.servicesPage.book}
                    </button>
                    <Link to={`/shop?service=${service.id}`} className="btn btn-secondary">
                      {t.servicesPage.shop}
                    </Link>
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>
      </section>

      <Pricing />

      <BookingModal open={modalOpen} onClose={() => setModal(false)} serviceId={selected} />
    </>
  )
}
