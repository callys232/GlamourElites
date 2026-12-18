import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { FashionService } from '../types/fashion'
import { fmt, useLanguage } from '../lib/languageContext'
import { serviceFromPrice } from '../lib/bookingSlots'
import BookingModal from './BookingModal'
import { useSectionUrls } from '../lib/siteImages'

export default function ServiceCard({
  service,
  active,
}: {
  service: FashionService
  active?: boolean
}) {
  const [imgIdx, setImgIdx]     = useState(0)
  const [modalOpen, setModal]   = useState(false)
  const { t } = useLanguage()
  const text = t.services[service.id as keyof typeof t.services]
  const price = serviceFromPrice(service.id)
  const images = useSectionUrls(`service:${service.id}`, service.images)
  // Uploads can shrink the list under the current index; clamp rather than show nothing.
  const shown = Math.min(imgIdx, images.length - 1)

  const prev = () => setImgIdx(() => (shown === 0 ? images.length - 1 : shown - 1))
  const next = () => setImgIdx(() => (shown + 1) % images.length)

  return (
    <>
      <div
        id={service.id}
        className={`group relative rounded-2xl overflow-hidden backdrop-blur-xl
          border transition-all duration-300 card-hover
          ${active
            ? 'border-white/30 scale-[1.02]'
            : 'border-white/8 hover:border-white/20'
          }`}
        style={{
          boxShadow: active ? `0 0 40px ${service.color}35` : undefined,
        }}
      >
        {/* Active glow overlay */}
        {active && (
          <div
            className="absolute inset-0 opacity-20 pointer-events-none z-0"
            style={{ background: `radial-gradient(circle at top, ${service.color}55, transparent 70%)` }}
          />
        )}

        {/* Image carousel */}
        <div className="relative h-44 md:h-52 overflow-hidden">
          <img
            src={images[shown]}
            alt={text.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          {/* Carousel controls — appear on hover */}
          {images.length > 1 && (
            <div
              className="absolute bottom-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
              onClick={e => e.preventDefault()}
            >
              <button
                onClick={prev}
                aria-label={t.common.previous}
                className="w-7 h-7 flex items-center justify-center bg-black/60 rounded-lg text-white text-xs
                  hover:bg-black/80 active:scale-90 transition-all"
              >
                ‹
              </button>
              <button
                onClick={next}
                aria-label={t.common.next}
                className="w-7 h-7 flex items-center justify-center bg-black/60 rounded-lg text-white text-xs
                  hover:bg-black/80 active:scale-90 transition-all"
              >
                ›
              </button>
            </div>
          )}

          {/* Dot indicator */}
          {images.length > 1 && (
            <div className="absolute bottom-3 left-3 flex gap-1">
              {images.map((_, i) => (
                <span
                  key={i}
                  className="w-1.5 h-1.5 rounded-full transition-all duration-300"
                  style={{
                    backgroundColor: i === shown ? service.color : 'rgba(255,255,255,0.35)',
                    transform: i === shown ? 'scale(1.3)' : 'scale(1)',
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="relative z-10 p-5 bg-[#1a0b2e]">
          <div
            className="h-0.5 w-10 rounded-full mb-3 transition-all duration-300 group-hover:w-16"
            style={{ backgroundColor: service.color }}
          />

          <h3 className="text-base font-bold text-white">{text.name}</h3>

          <p className="text-xs uppercase tracking-widest mt-1" style={{ color: service.color }}>
            {text.hint}
          </p>

          <p className="text-sm text-gray-300 mt-2.5 leading-relaxed line-clamp-2">
            {text.description}
          </p>

          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-gray-300">⏱ {text.duration}</span>
            {price && (
              <span className="px-2.5 py-1 rounded-full bg-[#d4af37]/10 border border-[#d4af37]/30 text-[#d4af37]">
                {fmt(t.book.from, { price })}
              </span>
            )}
          </div>

          <div className="mt-5 flex gap-2">
            <button type="button" onClick={() => setModal(true)} className="btn btn-primary flex-1 px-4 py-2.5 text-sm whitespace-nowrap">
              {t.servicesSection.book}
            </button>
            <Link to={`/services#${service.id}`} className="btn btn-secondary px-4 py-2.5 text-sm whitespace-nowrap">
              {t.servicesSection.details}
            </Link>
          </div>
        </div>
      </div>

      <BookingModal
        open={modalOpen}
        onClose={() => setModal(false)}
        serviceId={service.id}
      />
    </>
  )
}
