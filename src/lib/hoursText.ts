import { STUDIO_HOURS } from './bookingSlots'
import type { Translations } from './languageContext'

/** Monday-first display order (JS weekday numbers). */
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]

const range = (open: string, close: string) => `${open} – ${close}`

/** One row per day for the hours table. */
export function hoursRows(t: Translations) {
  return WEEK_ORDER.map(day => {
    const h = STUDIO_HOURS[day]
    return {
      day,
      name: t.days[day],
      time: h.byAppointment ? `${t.hours.byAppointment} (${range(h.open, h.close)})` : range(h.open, h.close),
    }
  })
}

/** Compact summary such as "Mon–Wed 09:00 – 19:00 · Thu–Fri 09:00 – 20:00 · …". */
export function hoursSummary(t: Translations) {
  const groups: { from: number; to: number; text: string }[] = []
  for (const day of WEEK_ORDER) {
    const h = STUDIO_HOURS[day]
    const text = h.byAppointment ? `${t.hours.byAppointment.toLowerCase()} (${range(h.open, h.close)})` : range(h.open, h.close)
    const last = groups[groups.length - 1]
    if (last && last.text === text) last.to = day
    else groups.push({ from: day, to: day, text })
  }
  return groups
    .map(g => `${t.daysShort[g.from]}${g.from === g.to ? '' : `–${t.daysShort[g.to]}`} ${g.text}`)
    .join(' · ')
}
