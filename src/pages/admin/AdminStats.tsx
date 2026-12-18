import { useEffect, useMemo, useState } from 'react'
import { listBookings } from '../../lib/adminBookings'
import { getMinBookingDate } from '../../lib/bookingSlots'
import type { Booking } from '../../lib/bookings'
import { bookableName, fmt, useLanguage } from '../../lib/languageContext'
import { useToast } from '../../component/useToast'

/** Bar color: the brand gold stepped down to pass the dark-surface lightness band (validated). */
const BAR = '#b08d26'
const MONTHS = 6

const monthKey = (iso: string) => iso.slice(0, 7) // YYYY-MM

function lastMonths(n: number, today: string) {
  const [y, m] = today.split('-').map(Number)
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(y, m - 1 - (n - 1 - i), 1))
    return d.toISOString().slice(0, 7)
  })
}

export default function AdminStats() {
  const { t, lang } = useLanguage()
  const s = t.admin.stats
  const { toast } = useToast()
  const [bookings, setBookings] = useState<Booking[] | null>(null)

  useEffect(() => {
    listBookings().then(setBookings).catch(e => toast(String(e instanceof Error ? e.message : e), 'error'))
  }, [toast])

  const today = getMinBookingDate()
  const locale = lang === 'tr' ? 'tr-TR' : 'en-GB'
  const monthLabel = (k: string) =>
    new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' }).format(new Date(`${k}-01T00:00:00Z`))

  const data = useMemo(() => {
    const list = bookings ?? []
    const months = lastMonths(MONTHS, today)
    const recent = list.filter(b => monthKey(b.created_at) >= months[0])
    const perMonth = months.map(k => ({ key: k, value: list.filter(b => monthKey(b.created_at) === k).length }))
    const byService = new Map<string, number>()
    recent.forEach(b => byService.set(b.service, (byService.get(b.service) ?? 0) + 1))
    const services = [...byService.entries()]
      .map(([id, value]) => ({ key: id, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)
    const decided = list.filter(b => b.status !== 'pending')
    return {
      thisMonth: perMonth[perMonth.length - 1].value,
      pending: list.filter(b => b.status === 'pending').length,
      upcoming: list.filter(b => b.status === 'confirmed' && b.date >= today).length,
      confirmRate: decided.length ? Math.round((100 * decided.filter(b => b.status === 'confirmed').length) / decided.length) : null,
      perMonth,
      services,
    }
  }, [bookings, today])

  if (!bookings) return null
  if (bookings.length === 0) return <p className="text-center text-gray-400 text-sm py-16">{s.noData}</p>

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Tile label={s.thisMonth} value={String(data.thisMonth)} />
        <Tile label={s.pending} value={String(data.pending)} />
        <Tile label={s.upcoming} value={String(data.upcoming)} />
        <Tile label={s.confirmRate} value={data.confirmRate === null ? '–' : `${data.confirmRate}%`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title={s.perMonth} subtitle={s.perMonthSub}
          rows={data.perMonth.map(m => ({ label: monthLabel(m.key), value: m.value }))} firstCol={s.month} countCol={s.count}>
          <Columns rows={data.perMonth.map(m => ({ label: monthLabel(m.key), value: m.value }))} tip={n => fmt(s.requests, { n: String(n) })} />
        </ChartCard>

        <ChartCard title={s.topServices} subtitle={s.topServicesSub}
          rows={data.services.map(x => ({ label: bookableName(t, x.key) || x.key, value: x.value }))} firstCol={s.service} countCol={s.count}>
          <Bars rows={data.services.map(x => ({ label: bookableName(t, x.key) || x.key, value: x.value }))} tip={n => fmt(s.requests, { n: String(n) })} />
        </ChartCard>
      </div>
    </div>
  )
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#1a0b2e] p-4">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-3xl font-bold mt-1 tabular-nums">{value}</p>
    </div>
  )
}

type Row = { label: string; value: number }

function ChartCard({ title, subtitle, rows, firstCol, countCol, children }: {
  title: string; subtitle: string; rows: Row[]; firstCol: string; countCol: string; children: React.ReactNode
}) {
  const { t } = useLanguage()
  return (
    <section className="rounded-2xl border border-white/10 bg-[#1a0b2e] p-4 md:p-5">
      <h2 className="font-semibold">{title}</h2>
      <p className="text-xs text-gray-400 mb-4">{subtitle}</p>
      {children}
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-xs text-gray-400 hover:text-white min-h-11 inline-flex items-center">{t.admin.stats.table}</summary>
        <table className="mt-2 w-full text-left text-sm">
          <thead><tr className="text-xs text-gray-400"><th className="font-normal py-1">{firstCol}</th><th className="font-normal py-1 text-right">{countCol}</th></tr></thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.label} className="border-t border-white/5"><td className="py-1">{r.label}</td><td className="py-1 text-right tabular-nums">{r.value}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}

/** Tooltip shown on hover and on keyboard focus. */
function Tip({ text }: { text: string }) {
  return (
    <span role="tooltip"
      className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1 whitespace-nowrap rounded-md bg-black/90 px-2 py-1 text-xs text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity z-10">
      {text}
    </span>
  )
}

/** Vertical columns: one per month, value on the cap, 4px rounded tops, square at the baseline. */
function Columns({ rows, tip }: { rows: Row[]; tip: (n: number) => string }) {
  const max = Math.max(1, ...rows.map(r => r.value))
  return (
    <div>
      <div className="h-40 flex items-end gap-2 border-b border-white/15">
        {rows.map(r => (
          <div key={r.label} tabIndex={0} aria-label={`${r.label}: ${tip(r.value)}`} className="group relative flex-1 h-full flex flex-col items-center justify-end outline-none focus-visible:bg-white/5 rounded-t">
            <Tip text={`${r.label}: ${tip(r.value)}`} />
            <span className="text-xs text-gray-300 tabular-nums mb-1">{r.value}</span>
            <div className="w-full max-w-6 rounded-t-[4px]" style={{ height: `${(r.value / max) * 100}%`, minHeight: r.value ? 2 : 0, background: BAR }} />
          </div>
        ))}
      </div>
      <div className="flex gap-2 mt-1.5" aria-hidden>
        {rows.map(r => <span key={r.label} className="flex-1 text-center text-xs text-gray-400">{r.label}</span>)}
      </div>
    </div>
  )
}

/** Horizontal bars: one per service, label left, value at the tip. */
function Bars({ rows, tip }: { rows: Row[]; tip: (n: number) => string }) {
  const max = Math.max(1, ...rows.map(r => r.value))
  return (
    <ul className="space-y-2.5">
      {rows.map(r => (
        <li key={r.label} tabIndex={0} aria-label={`${r.label}: ${tip(r.value)}`} className="group relative grid grid-cols-[minmax(0,7.5rem)_1fr] items-center gap-3 outline-none focus-visible:bg-white/5 rounded">
          <span className="text-xs text-gray-300 truncate">{r.label}</span>
          <span className="flex items-center gap-2 border-l border-white/15">
            <Tip text={`${r.label}: ${tip(r.value)}`} />
            <span className="h-5 max-h-6 rounded-r-[4px]" style={{ width: `${(r.value / max) * 85}%`, background: BAR }} />
            <span className="text-xs text-gray-300 tabular-nums">{r.value}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
