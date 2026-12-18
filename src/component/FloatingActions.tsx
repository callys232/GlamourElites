import { useCallback, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, MessageCircle, CalendarDays } from 'lucide-react'
import { buildWhatsAppUrl } from '../lib/config'
import { useLanguage } from '../lib/languageContext'
import AiChatPanel from './AiChatPanel'

/**
 * Quick actions.
 * - Phones/tablets (< md): a fixed bottom bar with WhatsApp · Book · Chat, always within thumb reach.
 * - Desktop (md+): two floating buttons bottom-right with hover hints.
 */
export default function FloatingActions() {
  const [aiOpen, setAiOpen] = useState(false)
  const [hint, setHint] = useState<'wa' | 'ai' | null>(null)
  const { t } = useLanguage()
  const { pathname } = useLocation()
  const closeAi = useCallback(() => setAiOpen(false), [])
  const waUrl = buildWhatsAppUrl(t.whatsappMsg.bookFab)
  const onBookPage = pathname.startsWith('/book')

  return (
    <>
      {/* ── Mobile bottom bar (above the chat backdrop, so the chat button can also close it).
             Hidden on /book, where the booking form has its own actions. ── */}
      {!onBookPage && (
        <div
          className="md:hidden fixed inset-x-0 bottom-0 z-[9999] border-t border-white/10 bg-[#120828]/95 backdrop-blur-lg
            px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
        >
          <div className="flex items-center gap-2">
            <a href={waUrl} target="_blank" rel="noopener noreferrer" aria-label={t.floating.whatsapp}
              className="btn btn-whatsapp px-3.5">
              <MessageCircle size={20} aria-hidden />
            </a>
            <Link to="/book" className="btn btn-primary flex-1">
              <CalendarDays size={18} aria-hidden />
              {t.nav.bookNow}
            </Link>
            <button type="button" onClick={() => setAiOpen(v => !v)} aria-label={t.floating.chat} aria-expanded={aiOpen}
              className={`btn px-3.5 border ${aiOpen ? 'bg-purple-700 border-purple-400/50' : 'border-white/15 bg-white/[0.06]'}`}>
              <Sparkles size={20} className="text-purple-200" aria-hidden />
            </button>
          </div>
        </div>
      )}

      {/* ── Desktop floating buttons ── */}
      <div className="hidden md:flex fixed bottom-5 right-4 z-[9990] flex-col items-center gap-3">
        <FabHint show={hint === 'wa'} label={t.floating.whatsapp}>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.floating.whatsapp}
            onMouseEnter={() => setHint('wa')}
            onMouseLeave={() => setHint(null)}
            onFocus={() => setHint('wa')}
            onBlur={() => setHint(null)}
            className="flex items-center justify-center w-14 h-14 rounded-2xl bg-[#25D366] shadow-xl shadow-[#25D366]/30
              hover:bg-[#3ee07a] hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
          >
            <MessageCircle size={24} className="text-[#04210f]" aria-hidden />
          </a>
        </FabHint>

        <FabHint show={hint === 'ai'} label={t.floating.chat}>
          <button
            type="button"
            onClick={() => setAiOpen(v => !v)}
            onMouseEnter={() => setHint('ai')}
            onMouseLeave={() => setHint(null)}
            onFocus={() => setHint('ai')}
            onBlur={() => setHint(null)}
            aria-label={t.floating.chat}
            aria-expanded={aiOpen}
            className={`flex items-center justify-center w-14 h-14 rounded-2xl shadow-xl transition-all duration-200
              ${aiOpen
                ? 'bg-purple-800 shadow-purple-500/40'
                : 'bg-gradient-to-br from-purple-600 to-purple-900 shadow-purple-600/30 hover:-translate-y-0.5 active:scale-95'}`}
          >
            <Sparkles size={22} className={aiOpen ? 'text-purple-200' : 'text-white'} aria-hidden />
          </button>
        </FabHint>
      </div>

      <AiChatPanel open={aiOpen} onClose={closeAi} />
    </>
  )
}

function FabHint({ show, label, children }: { show: boolean; label: string; children: React.ReactNode }) {
  return (
    <div className="relative">
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.15 }}
            className="absolute right-[calc(100%+10px)] top-1/2 -translate-y-1/2 pointer-events-none
              bg-[#1a1a1a] border border-white/10 text-white text-xs font-medium px-3 py-1.5 rounded-xl whitespace-nowrap shadow-xl"
            aria-hidden
          >
            {label}
          </motion.div>
        )}
      </AnimatePresence>
      {children}
    </div>
  )
}
