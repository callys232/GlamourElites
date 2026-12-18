import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Send, Sparkles } from 'lucide-react'
import { useLanguage } from '../lib/languageContext'
import { getReply } from '../lib/chatEngine'

/** `greeting` messages are rendered from the current language so they follow the language toggle. */
type Message = { id: number; role: 'ai' | 'user'; text: string; greeting?: boolean }

/** Renders **bold** and [label](/path) links; links navigate inside the app instead of reloading. */
function renderText(text: string, onNavigate: () => void) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/)
  return parts.map((p, i) => {
    if (/^\*\*(.+)\*\*$/.test(p)) return <strong key={i} className="text-white">{p.slice(2, -2)}</strong>
    const link = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (link) {
      return (
        <Link
          key={i}
          to={link[2]}
          onClick={onNavigate}
          className="text-[#d4af37] underline underline-offset-2 hover:text-yellow-300 transition-colors"
        >
          {link[1]}
        </Link>
      )
    }
    return <span key={i}>{p}</span>
  })
}

export default function AiChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang } = useLanguage()
  const [messages, setMessages] = useState<Message[]>([{ id: 0, role: 'ai', text: '', greeting: true }])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const nextId = useRef(1)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const replyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    if (!open) return
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 300)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(focusTimer)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  useEffect(() => () => clearTimeout(replyTimer.current), [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const send = () => {
    const text = input.trim()
    if (!text || typing) return
    setInput('')
    setMessages(m => [...m, { id: nextId.current++, role: 'user', text }])
    setTyping(true)
    replyTimer.current = setTimeout(() => {
      setTyping(false)
      setMessages(m => [...m, { id: nextId.current++, role: 'ai', text: getReply(text, lang) }])
    }, 500 + Math.random() * 400)
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop (mobile) */}
          <motion.div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[9998] md:hidden"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.div
            role="dialog"
            aria-label={t.chat.dialog}
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.96 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            className="fixed z-[9999] flex flex-col overflow-hidden
              bottom-[84px] md:bottom-[160px] right-4
              w-[calc(100vw-2rem)] max-w-[370px]
              rounded-3xl shadow-2xl shadow-purple-900/40
              border border-purple-500/20"
            style={{ height: 'min(520px, calc(100dvh - 170px))' }}
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-purple-400/70 to-transparent" />

            {/* Header */}
            <div className="shrink-0 flex items-center justify-between px-5 py-4
              bg-gradient-to-r from-[#2d1060] via-[#3b1280] to-[#1a0b2e]
              border-b border-purple-500/15">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/40">
                  <Sparkles size={16} className="text-white" aria-hidden />
                </div>
                <div>
                  <p className="text-sm font-bold text-white leading-none">{t.chat.title}</p>
                  <p className="text-xs text-purple-300 mt-0.5">{t.chat.subtitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.chat.close}
                className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/10 active:scale-90 transition-all"
              >
                <X size={15} className="text-white/70" aria-hidden />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#120828] scrollbar-hide" aria-live="polite">
              {messages.map(msg => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'ai' && (
                    <div className="w-6 h-6 rounded-lg bg-purple-700 flex items-center justify-center mr-2 mt-1 shrink-0 shadow-md shadow-purple-500/30">
                      <Sparkles size={11} className="text-white" aria-hidden />
                    </div>
                  )}
                  <div
                    className={`max-w-[82%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed
                      ${msg.role === 'ai'
                        ? 'bg-[#1e0d40] border border-purple-500/15 text-gray-200 rounded-tl-sm'
                        : 'bg-gradient-to-br from-purple-600 to-purple-800 text-white rounded-tr-sm shadow-md shadow-purple-500/20'
                      }`}
                  >
                    {renderText(msg.greeting ? t.chat.greeting : msg.text, onClose)}
                  </div>
                </motion.div>
              ))}

              {typing && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-purple-700 flex items-center justify-center shadow-md shadow-purple-500/30">
                    <Sparkles size={11} className="text-white" aria-hidden />
                  </div>
                  <div className="bg-[#1e0d40] border border-purple-500/15 px-4 py-2.5 rounded-2xl rounded-tl-sm flex gap-1.5 items-center">
                    {[0, 1, 2].map(i => (
                      <span
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-purple-400"
                        style={{ animation: `pulse-glow 1.2s ease-in-out ${i * 0.2}s infinite` }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={e => { e.preventDefault(); send() }}
              className="shrink-0 px-3 py-3 bg-[#120828] border-t border-purple-500/12"
            >
              <div className="flex items-center gap-2 bg-[#1e0d40] border border-purple-500/20
                rounded-2xl px-4 py-2 focus-within:border-purple-500/50 focus-within:shadow-lg
                focus-within:shadow-purple-500/10 transition-all duration-200">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder={t.chat.placeholder}
                  aria-label={t.chat.placeholder}
                  maxLength={500}
                  className="flex-1 bg-transparent text-white text-sm placeholder-purple-400/50 focus:outline-none min-w-0"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || typing}
                  aria-label={t.chat.send}
                  className="w-8 h-8 rounded-xl bg-purple-600 flex items-center justify-center shrink-0
                    hover:bg-purple-500 active:scale-90 disabled:opacity-40
                    shadow-md shadow-purple-500/30 transition-all duration-200"
                >
                  <Send size={13} className="text-white" aria-hidden />
                </button>
              </div>
              <p className="text-xs text-purple-400/60 text-center mt-2">{t.chat.footer}</p>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
