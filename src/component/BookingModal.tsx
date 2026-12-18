import { useEffect, useId, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { bookableName, fmt, useLanguage } from '../lib/languageContext'
import BookingForm from './BookingForm'

export default function BookingModal({
  open,
  onClose,
  serviceId,
}: {
  open: boolean
  onClose: () => void
  /** Service or package id from lib/bookingSlots BOOKABLE, e.g. 'makeup' or 'prestige'. */
  serviceId: string | null
}) {
  const { t } = useLanguage()
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  // Callers pass inline functions; keep the latest without re-running the open/close effect.
  const onCloseRef = useRef(onClose)
  useEffect(() => { onCloseRef.current = onClose })

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCloseRef.current()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    // Focus the first field once the panel has mounted.
    const timer = setTimeout(() => panelRef.current?.querySelector<HTMLElement>('input, select, textarea, button')?.focus(), 50)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      clearTimeout(timer)
      previouslyFocused?.focus?.()
    }
  }, [open])

  const name = bookableName(t, serviceId)
  const title = name ? fmt(t.book.modalTitle, { service: name }) : t.book.modalTitleGeneric

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center z-[10000] p-0 sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={e => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className="relative bg-[#1a0b2e] text-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d4af37]/60 to-transparent" />
            <div className="absolute -inset-4 bg-gradient-to-tr from-purple-600/10 via-transparent to-[#d4af37]/10 blur-3xl pointer-events-none" />

            <div className="relative z-10 p-6 max-h-[90vh] overflow-y-auto">
              <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-5 sm:hidden" />

              <h3 id={titleId} className="text-xl font-bold mb-1">{title}</h3>
              <p className="text-xs text-gray-400 mb-5">{t.book.subtitle}</p>

              <BookingForm variant="modal" fixedServiceId={serviceId} onDone={onClose} />

              <button
                type="button"
                onClick={onClose}
                className="mt-2 w-full min-h-11 text-sm text-gray-400 hover:text-white transition"
              >
                {t.common.cancel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
