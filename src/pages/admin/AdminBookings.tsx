import { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, Mail, MessageCircle, Phone, RefreshCw, RotateCcw, Trash2, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { bookingRef, type Booking, type BookingStatus } from '../../lib/bookings'
import { deleteBooking, listBookings, setBookingStatus } from '../../lib/adminBookings'
import { getSetting } from '../../lib/adminSchedule'
import { customerWhatsAppUrl, receiptEmail, statusEmail } from '../../lib/customerMessages'
import { sendCustomerEmail } from '../../lib/emailService'
import { bookableName, fmt, useLanguage } from '../../lib/languageContext'
import { useToast } from '../../component/useToast'
import { adminInputCls, timeAgo } from './ui'

type Filter = BookingStatus | 'all'
const FILTERS: Filter[] = ['pending', 'confirmed', 'declined', 'all']

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e))
const todayIso = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD in the admin's time zone

export default function AdminBookings() {
  const { t, lang } = useLanguage()
  const b = t.admin.bookings
  const { toast } = useToast()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<Filter>('pending')
  const [busyId, setBusyId] = useState<string | null>(null)
  /** Bookings whose status just changed: their WhatsApp button is highlighted as the next step. */
  const [nextStep, setNextStep] = useState<Set<string>>(new Set())
  /** Hours an unconfirmed request holds its time (studio setting); older pending requests are shown as expired. */
  const [holdHours, setHoldHours] = useState(24)
  useEffect(() => { getSetting('pending_hold_hours').then(setHoldHours).catch(() => {}) }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setBookings(await listBookings())
    } catch (e) {
      toast(fmt(b.saveFailed, { error: errText(e) }), 'error')
    } finally {
      setLoading(false)
    }
  }, [toast, b.saveFailed])

  useEffect(() => { void load() }, [load])

  // Live updates: new requests appear without a refresh.
  const newBookingMsg = b.newBooking
  useEffect(() => {
    if (!supabase) return
    const sb = supabase
    const channel = sb.channel('admin-bookings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, payload => {
        if (payload.eventType === 'INSERT') {
          const row = payload.new as Booking
          setBookings(list => (list.some(x => x.id === row.id) ? list : [row, ...list]))
          toast(fmt(newBookingMsg, { name: row.name, service: row.service_label || row.service }), 'info')
        } else if (payload.eventType === 'UPDATE') {
          const row = payload.new as Booking
          setBookings(list => list.map(x => (x.id === row.id ? row : x)))
        } else if (payload.eventType === 'DELETE') {
          const id = (payload.old as Partial<Booking>).id
          setBookings(list => list.filter(x => x.id !== id))
        }
      })
      .subscribe()
    return () => { void sb.removeChannel(channel) }
  }, [toast, newBookingMsg])

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { pending: 0, confirmed: 0, declined: 0, all: bookings.length }
    bookings.forEach(x => { c[x.status]++ })
    return c
  }, [bookings])

  const shown = useMemo(() => {
    const list = filter === 'all' ? bookings : bookings.filter(x => x.status === filter)
    // Pending requests: soonest appointment first. Everything else: newest request first (as loaded).
    return filter === 'pending'
      ? [...list].sort((x, y) => `${x.date} ${x.time}`.localeCompare(`${y.date} ${y.time}`))
      : list
  }, [bookings, filter])

  const emailCustomer = async (bk: Booking) => {
    const mail = statusEmail(bk) ?? receiptEmail(bk)
    try {
      await sendCustomerEmail({ toEmail: bk.email, toName: bk.name, ...mail })
      return true
    } catch (e) {
      toast(fmt(b.emailFailed, { error: errText(e) }), 'error')
      return false
    }
  }

  const changeStatus = async (bk: Booking, status: BookingStatus, note: string) => {
    setBusyId(bk.id)
    try {
      const updated = await setBookingStatus(bk.id, status, note.trim())
      setBookings(list => list.map(x => (x.id === updated.id ? updated : x)))
      if (status === 'pending') {
        toast(b.done.pending, 'info')
      } else if (await emailCustomer(updated)) {
        toast(b.done[status], 'success')
      }
      if (status !== 'pending') setNextStep(s => new Set(s).add(bk.id))
    } catch (e) {
      toast(fmt(b.saveFailed, { error: errText(e) }), 'error')
    } finally {
      setBusyId(null)
    }
  }

  const resend = async (bk: Booking) => {
    setBusyId(bk.id)
    if (await emailCustomer(bk)) toast(fmt(b.emailSent, { email: bk.email }), 'success')
    setBusyId(null)
  }

  const remove = async (bk: Booking) => {
    if (!window.confirm(b.deleteConfirm)) return
    setBusyId(bk.id)
    try {
      await deleteBooking(bk.id)
      setBookings(list => list.filter(x => x.id !== bk.id))
    } catch (e) {
      toast(fmt(b.saveFailed, { error: errText(e) }), 'error')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-5">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1">
          {FILTERS.map(f => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}
              className="chip shrink-0 px-4 text-sm">
              {b.filters[f]} <span className="ml-1 opacity-70">{counts[f]}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={load} disabled={loading} aria-label={b.refresh}
          className="ml-auto shrink-0 min-h-11 min-w-11 inline-flex items-center justify-center rounded-xl border border-white/10 text-gray-300 hover:text-white hover:border-white/25">
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} aria-hidden />
        </button>
      </div>

      {!loading && shown.length === 0 && <p className="text-center text-gray-400 text-sm py-16">{b.empty}</p>}

      <ul className="grid gap-4 md:grid-cols-2">
        {shown.map(bk => (
          <BookingCard
            key={bk.id}
            booking={bk}
            busy={busyId === bk.id}
            highlightWhatsApp={nextStep.has(bk.id)}
            expired={bk.status === 'pending' && Date.now() - new Date(bk.created_at).getTime() > holdHours * 3600_000}
            lang={lang}
            onStatus={(status, note) => changeStatus(bk, status, note)}
            onResend={() => resend(bk)}
            onDelete={() => remove(bk)}
          />
        ))}
      </ul>
    </div>
  )
}

const STATUS_STYLE: Record<BookingStatus, string> = {
  pending: 'bg-amber-400/15 text-amber-300 border-amber-400/30',
  confirmed: 'bg-emerald-400/15 text-emerald-300 border-emerald-400/30',
  declined: 'bg-red-400/15 text-red-300 border-red-400/30',
}

function BookingCard({ booking: bk, busy, highlightWhatsApp, expired, lang, onStatus, onResend, onDelete }: {
  booking: Booking
  busy: boolean
  highlightWhatsApp: boolean
  expired: boolean
  lang: string
  onStatus: (status: BookingStatus, note: string) => void
  onResend: () => void
  onDelete: () => void
}) {
  const { t } = useLanguage()
  const b = t.admin.bookings
  const [note, setNote] = useState(bk.admin_note)
  const locale = lang === 'tr' ? 'tr-TR' : 'en-GB'
  const longDate = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC' })
    .format(new Date(`${bk.date}T00:00:00Z`))
  const past = bk.date < todayIso()
  // The WhatsApp message reflects the note being typed, so the admin can send it before saving.
  const waUrl = customerWhatsAppUrl({ ...bk, admin_note: note })

  return (
    <li className={`rounded-2xl border bg-[#1a0b2e] p-4 md:p-5 ${bk.status === 'pending' ? 'border-[#d4af37]/30' : 'border-white/10'}`}>
      <div className="flex items-start gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-white truncate">{bk.name}</p>
          <p className="text-sm text-[#d4af37] font-medium">{bookableName(t, bk.service) || bk.service_label}</p>
        </div>
        <span className={`ml-auto shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full border ${STATUS_STYLE[bk.status]}`}>
          {b.status[bk.status]}
        </span>
      </div>

      {expired && (
        <p className="mt-3 text-xs rounded-lg border border-amber-400/30 bg-amber-400/10 text-amber-200 px-3 py-2">{b.expired}</p>
      )}

      <p className={`mt-3 text-base font-semibold ${past ? 'text-gray-400' : 'text-white'}`}>
        {longDate} · {bk.time}
        {past && <span className="ml-2 text-xs font-normal text-gray-400">({b.past})</span>}
      </p>

      <dl className="mt-2 text-sm text-gray-300 space-y-1">
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <a href={`tel:${bk.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-1.5 hover:text-white min-h-11">
            <Phone size={14} aria-hidden /> {bk.phone}
          </a>
          <a href={`mailto:${bk.email}`} className="inline-flex items-center gap-1.5 hover:text-white min-h-11 break-all">
            <Mail size={14} aria-hidden /> {bk.email}
          </a>
        </div>
        {bk.notes && (
          <div className="rounded-lg bg-white/[0.04] px-3 py-2 mt-2">
            <dt className="text-xs text-gray-400">{b.notes}</dt>
            <dd className="whitespace-pre-wrap">{bk.notes}</dd>
          </div>
        )}
      </dl>

      <p className="mt-2 text-xs text-gray-400">
        {fmt(b.ref, { ref: bookingRef(bk.id) })} · {fmt(b.requested, { when: timeAgo(bk.created_at, lang) })} · {fmt(b.lang, { lang: bk.lang.toUpperCase() })}
        {bk.reminder_sent_at && <> · <span className="text-emerald-300">{b.reminderSent}</span></>}
      </p>

      <label htmlFor={`note-${bk.id}`} className="block text-xs text-gray-400 mt-4 mb-1">{b.note}</label>
      <textarea id={`note-${bk.id}`} rows={2} value={note} onChange={e => setNote(e.target.value)} maxLength={1000}
        placeholder={b.notePlaceholder} className={`${adminInputCls} resize-none`} />

      <div className="mt-3 grid grid-cols-2 gap-2">
        {bk.status !== 'confirmed' && (
          <button type="button" disabled={busy} onClick={() => onStatus('confirmed', note)} className="btn btn-primary">
            <Check size={18} aria-hidden /> {b.confirm}
          </button>
        )}
        {bk.status !== 'declined' && (
          <button type="button" disabled={busy} onClick={() => onStatus('declined', note)} className="btn btn-secondary">
            <X size={18} aria-hidden /> {b.decline}
          </button>
        )}
        {bk.status !== 'pending' && (
          <button type="button" disabled={busy} onClick={() => onStatus('pending', note)} className="btn btn-secondary">
            <RotateCcw size={16} aria-hidden /> {b.reopen}
          </button>
        )}
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2">
        <a href={waUrl} target="_blank" rel="noopener noreferrer"
          className={`btn ${highlightWhatsApp ? 'btn-whatsapp' : 'btn-secondary'}`}>
          <MessageCircle size={18} aria-hidden /> {b.waCustomer}
        </a>
        <button type="button" disabled={busy} onClick={onResend} className="btn btn-secondary">
          <Mail size={16} aria-hidden /> {b.resendEmail}
        </button>
      </div>

      <div className="mt-3 text-right">
        <button type="button" disabled={busy} onClick={onDelete}
          className="min-h-11 px-2 inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-300">
          <Trash2 size={14} aria-hidden /> {b.delete}
        </button>
      </div>
    </li>
  )
}
