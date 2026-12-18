import { useEffect, useMemo, useState } from 'react'
import { BellRing, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react'
import { listBookings } from '../../lib/adminBookings'
import {
  addClosure, deleteClosure, getSetting, listClosures, sendRemindersNow, setSetting, type Closure,
} from '../../lib/adminSchedule'
import { STUDIO_HOURS, getMinBookingDate } from '../../lib/bookingSlots'
import type { Booking, BookingStatus } from '../../lib/bookings'
import { bookableName, fmt, useLanguage } from '../../lib/languageContext'
import { useToast } from '../../component/useToast'
import { adminInputCls } from './ui'

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e))

/** Date arithmetic on YYYY-MM-DD strings in UTC, so the admin's own time zone never shifts a day. */
const parse = (d: string) => new Date(`${d}T00:00:00Z`)
const iso = (d: Date) => d.toISOString().slice(0, 10)
const addDays = (d: string, n: number) => { const x = parse(d); x.setUTCDate(x.getUTCDate() + n); return iso(x) }
const mondayOf = (d: string) => addDays(d, -((parse(d).getUTCDay() + 6) % 7))
const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
const toHHMM = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

const DOT: Record<BookingStatus, string> = { pending: 'bg-amber-300', confirmed: 'bg-emerald-300', declined: 'bg-red-300' }

export default function AdminCalendar() {
  const { t, lang } = useLanguage()
  const c = t.admin.calendar
  const { toast } = useToast()
  const today = getMinBookingDate() // today in Istanbul
  const [weekStart, setWeekStart] = useState(() => mondayOf(today))
  const [bookings, setBookings] = useState<Booking[]>([])
  const [closures, setClosures] = useState<Closure[]>([])

  const reloadClosures = () => listClosures(addDays(today, -90)).then(setClosures)

  useEffect(() => {
    Promise.all([listBookings(), listClosures(addDays(today, -90))])
      .then(([b, cl]) => { setBookings(b); setClosures(cl) })
      .catch(e => toast(fmt(c.failed, { error: errText(e) }), 'error'))
  }, [today, toast, c.failed])

  const locale = lang === 'tr' ? 'tr-TR' : 'en-GB'
  const dayName = (d: string) => new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(parse(d))
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const byDay = useMemo(() => {
    const map = new Map<string, Booking[]>()
    bookings
      .filter(b => b.status !== 'declined')
      .forEach(b => map.set(b.date, [...(map.get(b.date) ?? []), b]))
    map.forEach(list => list.sort((x, y) => x.time.localeCompare(y.time)))
    return map
  }, [bookings])

  const removeClosure = async (id: string) => {
    try {
      await deleteClosure(id)
      await reloadClosures()
    } catch (e) {
      toast(fmt(c.failed, { error: errText(e) }), 'error')
    }
  }

  const rangeLabel = `${dayName(days[0])} – ${dayName(days[6])}`

  return (
    <div className="space-y-8">
      {/* Week navigation */}
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setWeekStart(addDays(weekStart, -7))} aria-label={c.prevWeek}
          className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-xl border border-white/10 hover:border-white/25">
          <ChevronLeft size={18} aria-hidden />
        </button>
        <p className="font-semibold text-sm md:text-base flex-1 text-center md:flex-none md:px-2" aria-live="polite">{rangeLabel}</p>
        <button type="button" onClick={() => setWeekStart(addDays(weekStart, 7))} aria-label={c.nextWeek}
          className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-xl border border-white/10 hover:border-white/25">
          <ChevronRight size={18} aria-hidden />
        </button>
        <button type="button" onClick={() => setWeekStart(mondayOf(today))} disabled={weekStart === mondayOf(today)}
          className="btn btn-secondary px-4 text-sm md:ml-2">{c.thisWeek}</button>
      </div>

      {/* Week: stacked on phones, 7 columns on wide screens */}
      <ol className="grid gap-3 lg:grid-cols-7">
        {days.map(d => {
          const hours = STUDIO_HOURS[parse(d).getUTCDay()]
          const dayClosures = closures.filter(cl => cl.date === d)
          const allDay = dayClosures.some(cl => !cl.start_time)
          const list = byDay.get(d) ?? []
          return (
            <li key={d} className={`rounded-2xl border p-3 lg:min-h-28 ${d === today ? 'border-[#d4af37]/50 bg-[#d4af37]/[0.06]' : 'border-white/10 bg-[#1a0b2e]'}`}>
              <p className={`text-sm font-semibold ${d === today ? 'text-[#d4af37]' : 'text-white'}`}>{dayName(d)}</p>
              <p className="text-xs text-gray-400">
                {allDay ? c.closedDay : `${hours.open}–${hours.close}${hours.byAppointment ? ` · ${c.byAppointment}` : ''}`}
              </p>

              {dayClosures.filter(cl => cl.start_time).map(cl => (
                <p key={cl.id} className="mt-2 text-xs rounded-lg bg-red-400/10 border border-red-400/25 text-red-200 px-2 py-1">
                  {c.closed} {cl.start_time}–{cl.end_time}{cl.reason && ` · ${cl.reason}`}
                </p>
              ))}
              {allDay && dayClosures.find(cl => !cl.start_time)?.reason && (
                <p className="mt-2 text-xs text-red-200">{dayClosures.find(cl => !cl.start_time)?.reason}</p>
              )}

              <ul className="mt-2 space-y-1.5">
                {list.map(b => (
                  <li key={b.id} className="rounded-lg bg-white/[0.05] px-2 py-1.5">
                    <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${DOT[b.status]}`} aria-hidden />
                      {b.time}–{toHHMM(toMin(b.time) + b.duration_min)}
                      <span className="sr-only">{t.admin.bookings.status[b.status]}</span>
                    </p>
                    <p className="text-xs text-gray-300 truncate">{b.name}</p>
                    <p className="text-xs text-gray-400 truncate">{bookableName(t, b.service) || b.service_label}</p>
                  </li>
                ))}
                {list.length === 0 && !allDay && <li className="text-xs text-gray-400">{c.noBookings}</li>}
              </ul>
            </li>
          )
        })}
      </ol>
      <p className="text-xs text-gray-400 flex flex-wrap gap-4 -mt-5">
        {(['pending', 'confirmed'] as const).map(s => (
          <span key={s} className="inline-flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${DOT[s]}`} aria-hidden /> {t.admin.bookings.status[s]}
          </span>
        ))}
      </p>

      {/* Availability settings */}
      <section aria-labelledby="availability-title" className="grid gap-4 md:grid-cols-2">
        <h2 id="availability-title" className="md:col-span-2 text-xl font-serif font-bold">{c.availability}</h2>

        <div className="rounded-2xl border border-white/10 bg-[#1a0b2e] p-4 md:p-5 space-y-5">
          <NumberSettingField setting="capacity" label={c.capacity} hint={c.capacityHint} max={20} />
          <NumberSettingField setting="pending_hold_hours" label={c.holdHours} hint={c.holdHoursHint} max={168} />
        </div>

        <RemindersCard />

        <ClosureForm today={today} onAdded={reloadClosures} />

        <div className="rounded-2xl border border-white/10 bg-[#1a0b2e] p-4 md:p-5">
          <p className="text-sm font-semibold mb-3">{c.upcoming}</p>
          {closures.filter(cl => cl.date >= today).length === 0 ? (
            <p className="text-sm text-gray-400">{c.none}</p>
          ) : (
            <ul className="space-y-2">
              {closures.filter(cl => cl.date >= today).map(cl => (
                <li key={cl.id} className="flex items-center gap-3 text-sm">
                  <span className="min-w-0">
                    <span className="font-semibold">{dayName(cl.date)}</span>
                    <span className="text-gray-300"> · {cl.start_time ? `${cl.start_time}–${cl.end_time}` : c.allDay}</span>
                    {cl.reason && <span className="text-gray-400"> · {cl.reason}</span>}
                  </span>
                  <button type="button" onClick={() => removeClosure(cl.id)} aria-label={c.remove} title={c.remove}
                    className="ml-auto min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-gray-400 hover:text-red-300">
                    <Trash2 size={16} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}

function ClosureForm({ today, onAdded }: { today: string; onAdded: () => Promise<void> }) {
  const { t } = useLanguage()
  const c = t.admin.calendar
  const { toast } = useToast()
  const [date, setDate] = useState(today)
  const [allDay, setAllDay] = useState(true)
  const [from, setFrom] = useState('12:00')
  const [to, setTo] = useState('14:00')
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!allDay && toMin(to) <= toMin(from)) { toast(c.badRange, 'error'); return }
    setBusy(true)
    try {
      await addClosure({ date, start_time: allDay ? null : from, end_time: allDay ? null : to, reason: reason.trim() })
      await onAdded()
      setReason('')
      toast(c.added, 'success')
    } catch (err) {
      toast(fmt(c.failed, { error: errText(err) }), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-white/10 bg-[#1a0b2e] p-4 md:p-5 space-y-3">
      <p className="text-sm font-semibold">{c.addClosure}</p>
      <div className="grid grid-cols-2 gap-3 items-end">
        <div>
          <label htmlFor="closure-date" className="text-xs text-gray-400 mb-1 block">{c.date}</label>
          <input id="closure-date" type="date" required min={today} value={date} onChange={e => setDate(e.target.value)} className={adminInputCls} />
        </div>
        <label className="flex items-center gap-2 text-sm min-h-11 cursor-pointer">
          <input type="checkbox" checked={allDay} onChange={e => setAllDay(e.target.checked)} className="h-4 w-4 accent-[#d4af37]" />
          {c.allDay}
        </label>
      </div>
      {!allDay && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="closure-from" className="text-xs text-gray-400 mb-1 block">{c.from}</label>
            <input id="closure-from" type="time" required value={from} onChange={e => setFrom(e.target.value)} className={adminInputCls} />
          </div>
          <div>
            <label htmlFor="closure-to" className="text-xs text-gray-400 mb-1 block">{c.to}</label>
            <input id="closure-to" type="time" required value={to} onChange={e => setTo(e.target.value)} className={adminInputCls} />
          </div>
        </div>
      )}
      <div>
        <label htmlFor="closure-reason" className="text-xs text-gray-400 mb-1 block">{c.reason}</label>
        <input id="closure-reason" maxLength={200} value={reason} onChange={e => setReason(e.target.value)}
          placeholder={c.reasonPlaceholder} className={adminInputCls} />
      </div>
      <button type="submit" disabled={busy} className="btn btn-primary w-full">{c.add}</button>
    </form>
  )
}

function RemindersCard() {
  const { t } = useLanguage()
  const c = t.admin.calendar
  const { toast } = useToast()
  const [busy, setBusy] = useState(false)

  const send = async () => {
    setBusy(true)
    try {
      const n = await sendRemindersNow()
      toast(fmt(c.sentCount, { n: String(n) }), 'success')
    } catch (e) {
      const msg = errText(e)
      toast(msg.includes('reminders_not_configured') ? c.notConfigured : fmt(c.failed, { error: msg }), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#1a0b2e] p-4 md:p-5">
      <p className="text-sm font-semibold flex items-center gap-2"><BellRing size={16} aria-hidden /> {c.reminders}</p>
      <p className="text-xs text-gray-400 mt-1 mb-3">{c.remindersHint}</p>
      <button type="button" onClick={send} disabled={busy} className="btn btn-secondary w-full">{busy ? t.common.sending : c.sendNow}</button>
    </div>
  )
}

/** One numeric studio setting with its own Save button. */
function NumberSettingField({ setting, label, hint, max }: {
  setting: 'capacity' | 'pending_hold_hours'; label: string; hint: string; max: number
}) {
  const { t } = useLanguage()
  const c = t.admin.calendar
  const { toast } = useToast()
  const [saved, setSaved] = useState<number | null>(null)
  const [input, setInput] = useState('')

  useEffect(() => {
    getSetting(setting)
      .then(n => { setSaved(n); setInput(String(n)) })
      .catch(e => toast(fmt(c.failed, { error: errText(e) }), 'error'))
  }, [setting, toast, c.failed])

  const save = async () => {
    const n = Math.max(1, Math.min(max, Math.round(Number(input) || 1)))
    try {
      await setSetting(setting, n)
      setSaved(n)
      setInput(String(n))
      toast(c.saved, 'success')
    } catch (e) {
      toast(fmt(c.failed, { error: errText(e) }), 'error')
    }
  }

  return (
    <div>
      <label htmlFor={`setting-${setting}`} className="text-sm font-semibold block">{label}</label>
      <p className="text-xs text-gray-400 mt-1 mb-3">{hint}</p>
      <div className="flex gap-2">
        <input id={`setting-${setting}`} type="number" min={1} max={max} inputMode="numeric" value={input}
          onChange={e => setInput(e.target.value)} className={`${adminInputCls} !w-24`} />
        <button type="button" onClick={save} disabled={saved === null || String(saved) === input} className="btn btn-primary px-5">{c.save}</button>
      </div>
    </div>
  )
}
