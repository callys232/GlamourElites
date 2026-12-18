import { motion } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import { BOOKABLE } from '../lib/bookingSlots'
import { useLanguage } from '../lib/languageContext'
import BookingForm from '../component/BookingForm'

export default function BookPage() {
  const { t } = useLanguage()
  const [params] = useSearchParams()
  const requested = params.get('service')
  const initialServiceId = BOOKABLE.some(b => b.id === requested) ? requested : null

  return (
    <section className="min-h-screen bg-[#0c0000] text-white py-12 md:py-16 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#4c1d95,transparent_65%)] opacity-25" />

      <div className="relative max-w-xl mx-auto px-4 sm:px-5">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <p className="eyebrow mb-2 text-center">{t.book.eyebrow}</p>
          <h1 className="text-3xl md:text-4xl font-extrabold text-center font-serif mb-2">{t.book.title}</h1>
          <p className="text-gray-300 text-sm text-center mb-8">{t.book.subtitle}</p>

          <div className="relative bg-[#1a0b2e] border border-white/10 rounded-2xl p-5 sm:p-7 shadow-2xl overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d4af37]/50 to-transparent" />
            {/* key: restart the flow if the ?service= link changes */}
            <BookingForm key={initialServiceId ?? 'none'} variant="page" initialServiceId={initialServiceId} />
          </div>
        </motion.div>
      </div>
    </section>
  )
}
