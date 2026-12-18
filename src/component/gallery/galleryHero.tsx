import { useState } from 'react'
import { motion } from 'framer-motion'
import BookingModal from '../BookingModal'
import { galleryItems } from '../../mocks/mockFashion'
import { bookableName, fmt, useLanguage } from '../../lib/languageContext'
import { firstImageUrl, useAllSiteImages } from '../../lib/siteImages'
import { serviceFromPrice } from '../../lib/bookingSlots'

/** Gallery page: one card per bookable session, each opening the booking sheet. */
export default function GalleryPage() {
  const { t } = useLanguage()
  const photos = useAllSiteImages()
  const [modalOpen, setModalOpen] = useState(false)
  const [selected,  setSelected]  = useState<string | null>(null)

  const items = galleryItems.map(i => ({
    ...i,
    name: fmt(t.galleryPage.session, { service: bookableName(t, i.serviceId) }),
    img: firstImageUrl(photos, `service:${i.serviceId}`, i.img),
    price: serviceFromPrice(i.serviceId), // the published price list is the only source
  }))

  const openBooking = (serviceId: string) => { setSelected(serviceId); setModalOpen(true) }

  return (
    <section className="bg-[#1a0b2e] text-white py-14">
      <div className="max-w-6xl mx-auto px-5">

        <header className="text-center mb-10">
          <p className="eyebrow mb-2">{t.galleryPage.heroEyebrow}</p>
          <h2 className="text-3xl md:text-5xl font-extrabold font-serif">{t.galleryPage.heroTitle}</h2>
          <p className="mt-2 text-gray-300 text-sm">{t.galleryPage.heroSubtitle}</p>
        </header>

        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-5">
          {items.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07, duration: 0.35 }}
              className="group bg-[#0b0615] rounded-2xl overflow-hidden
                border border-white/8 hover:border-white/22
                hover:-translate-y-1 hover:shadow-xl
                transition-all duration-300"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={item.img}
                  alt={item.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              </div>

              <div className="p-4">
                <h3 className="font-semibold text-base text-white">{item.name}</h3>
                {item.price && <p className="text-sm text-[#d4af37] font-medium mt-0.5">{fmt(t.book.from, { price: item.price })}</p>}
                <button
                  onClick={() => openBooking(item.serviceId)}
                  className="mt-3 inline-flex items-center gap-1.5 min-h-11 px-5 rounded-xl text-sm font-semibold
                    border border-[#d4af37]/60 text-[#d4af37]
                    hover:bg-[#d4af37] hover:text-black
                    transition-all duration-200 active:scale-95"
                >
                  {t.galleryPage.bookNow}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <BookingModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        serviceId={selected}
      />
    </section>
  )
}
