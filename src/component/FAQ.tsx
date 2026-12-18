import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { buildWhatsAppUrl } from '../lib/config'
import { useLanguage } from '../lib/languageContext'

const FAQ_COLORS = ['#d4af37', '#a855f7', '#ec4899', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#a855f7']

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0)
  const { t } = useLanguage()
  const faqs = t.faq.items.map((item, i) => ({ ...item, color: FAQ_COLORS[i % FAQ_COLORS.length] }))

  return (
    <section className="py-16 md:py-24 bg-[#0b0615] relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,#4c1d95,transparent_65%)] opacity-20" />

      <div className="relative max-w-3xl mx-auto px-5">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-14"
        >
          <p className="eyebrow mb-3">{t.faq.eyebrow}</p>
          <h2 className="text-3xl md:text-5xl font-extrabold font-serif">
            {t.faq.titleBefore} <span className="shimmer-text">{t.faq.titleAccent}</span>
          </h2>
          <p className="text-gray-400 mt-4 text-sm max-w-sm mx-auto">
            {t.faq.subtitle}
          </p>
        </motion.div>

        {/* Accordion */}
        <div className="space-y-3">
          {faqs.map((faq, i) => {
            const isOpen = open === i
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.35 }}
              >
                <motion.div
                  animate={{
                    borderColor: isOpen ? `${faq.color}40` : 'rgba(255,255,255,0.06)',
                    boxShadow: isOpen ? `0 8px 32px ${faq.color}12` : 'none',
                  }}
                  transition={{ duration: 0.25 }}
                  className="rounded-2xl border overflow-hidden bg-[#1a0b2e]"
                >
                  {/* Question row */}
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="w-full flex items-start gap-4 p-5 text-left
                      hover:bg-white/[0.02] transition-colors duration-200 group"
                  >
                    {/* Icon */}
                    <motion.div
                      animate={{
                        rotate: isOpen ? 45 : 0,
                        backgroundColor: isOpen ? `${faq.color}20` : 'rgba(255,255,255,0.04)',
                        borderColor: isOpen ? `${faq.color}50` : 'rgba(255,255,255,0.08)',
                      }}
                      transition={{ duration: 0.25 }}
                      className="shrink-0 mt-0.5 w-7 h-7 rounded-full border flex items-center justify-center"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        style={{ color: isOpen ? faq.color : '#9ca3af' }}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                      </svg>
                    </motion.div>

                    <span
                      className="text-sm font-semibold leading-snug transition-colors duration-200"
                      style={{ color: isOpen ? '#ffffff' : '#d1d5db' }}
                    >
                      {faq.q}
                    </span>
                  </button>

                  {/* Answer */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pl-16">
                          <div
                            className="h-px w-full mb-4 opacity-20"
                            style={{ background: `linear-gradient(90deg, ${faq.color}, transparent)` }}
                          />
                          <p className="text-gray-400 text-sm leading-relaxed">{faq.a}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </motion.div>
            )
          })}
        </div>

        {/* Bottom note */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mt-10 flex flex-col items-center gap-3 text-center"
        >
          <p className="text-sm text-gray-400">{t.faq.stillBefore} {t.faq.stillAfter}</p>
          <a
            href={buildWhatsAppUrl(t.whatsappMsg.question)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp w-full sm:w-auto"
          >
            {t.faq.stillLink}
          </a>
        </motion.div>

      </div>
    </section>
  )
}
