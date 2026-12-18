/**
 * Single source of truth for studio hours, bookable services and time slots.
 * The hours table, the booking forms and the chat assistant all read from here.
 */

export const STUDIO_TIMEZONE = 'Europe/Istanbul'

export type DayHours = { open: string; close: string; byAppointment?: boolean }

/** Indexed by JS weekday: 0 = Sunday … 6 = Saturday. */
export const STUDIO_HOURS: DayHours[] = [
  { open: '11:00', close: '18:00', byAppointment: true }, // Sun
  { open: '09:00', close: '19:00' }, // Mon
  { open: '09:00', close: '19:00' }, // Tue
  { open: '09:00', close: '19:00' }, // Wed
  { open: '09:00', close: '20:00' }, // Thu
  { open: '09:00', close: '20:00' }, // Fri
  { open: '08:00', close: '21:00' }, // Sat
]

/**
 * Bookable items.
 * - `minutes`: the shortest typical session, used so a start time never runs past closing.
 * - `blockMinutes`: the longest typical session (the top of the advertised range, e.g. braiding "3–6 h"),
 *   which a booking holds when counting overlaps, so a long braid can't be double-booked.
 * - `fromPrice`: the starting price shown on service cards (only where the site already lists one).
 */
export const BOOKABLE = [
  { id: 'makeup',         minutes: 90,  blockMinutes: 120, fromPrice: '₺4.850' },
  { id: 'braiding',       minutes: 180, blockMinutes: 360, fromPrice: '₺3.500' },
  { id: 'sewing',         minutes: 60,  blockMinutes: 60 },
  { id: 'dreadlocks',     minutes: 120, blockMinutes: 300 },
  { id: 'wigs-barbering', minutes: 60,  blockMinutes: 90,  fromPrice: '₺2.000' },
  { id: 'atelier',        minutes: 90,  blockMinutes: 90,  price: '₺4.850',  usd: '$150' },
  { id: 'prestige',       minutes: 120, blockMinutes: 120, price: '₺9.500',  usd: '$295' },
  { id: 'haute',          minutes: 120, blockMinutes: 120, price: '₺16.500', usd: '$510' },
] as const

export type BookableId = (typeof BOOKABLE)[number]['id']
export const PACKAGE_IDS = ['atelier', 'prestige', 'haute'] as const
export type PackageId = (typeof PACKAGE_IDS)[number]

export const SERVICE_IDS = ['makeup', 'braiding', 'sewing', 'dreadlocks', 'wigs-barbering'] as const
export type ServiceId = (typeof SERVICE_IDS)[number]

export const packagePrice = (id: PackageId) => BOOKABLE.find(b => b.id === id) as { price: string; usd: string }

/** Starting price for a single service, if one is published. */
export const serviceFromPrice = (id: string): string | undefined => {
  const item = BOOKABLE.find(b => b.id === id)
  return item && 'fromPrice' in item ? item.fromPrice : undefined
}

const SLOT_STEP_MIN = 90
const DEFAULT_SESSION_MIN = 60
/** Earliest a same-day slot can start, so the studio has time to confirm. */
const SAME_DAY_LEAD_MIN = 60

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}
const toHHMM = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`

/** Current date and time in Istanbul, regardless of the visitor's own timezone. */
function istanbulNow() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: STUDIO_TIMEZONE,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date())
  const get = (type: string) => parts.find(p => p.type === type)?.value ?? '00'
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  }
}

/** Today's date in Istanbul as YYYY-MM-DD, for the date input's `min`. */
export function getMinBookingDate(): string {
  return istanbulNow().date
}

/** Weekday (0 = Sunday) of the current day in Istanbul. */
export function getIstanbulWeekday(): number {
  const [y, m, d] = istanbulNow().date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

/** The next `count` days starting today (Istanbul), for the day picker. */
export function upcomingDates(count: number): { date: string; weekday: number; day: number; month: number }[] {
  const [y, m, d] = istanbulNow().date.split('-').map(Number)
  return Array.from({ length: count }, (_, i) => {
    const dt = new Date(Date.UTC(y, m - 1, d + i))
    return {
      date: dt.toISOString().slice(0, 10),
      weekday: dt.getUTCDay(),
      day: dt.getUTCDate(),
      month: dt.getUTCMonth(),
    }
  })
}

function weekdayOf(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

export function sessionMinutes(serviceId: string | null | undefined) {
  return BOOKABLE.find(b => b.id === serviceId)?.minutes ?? DEFAULT_SESSION_MIN
}

/** How long a booking holds its time when counting overlaps against the studio's capacity. */
export function blockMinutes(serviceId: string | null | undefined) {
  return BOOKABLE.find(b => b.id === serviceId)?.blockMinutes ?? DEFAULT_SESSION_MIN
}

/**
 * Start times for a date: every 90 minutes from opening, ending early enough
 * that the chosen service finishes by closing time. Past times today are removed.
 */
export function getStudioTimeSlots(
  dateStr: string,
  serviceId?: string | null,
): { slots: string[]; isSunday: boolean } {
  if (!dateStr) return { slots: [], isSunday: false }

  const day = weekdayOf(dateStr)
  const { open, close } = STUDIO_HOURS[day]
  const lastStart = toMin(close) - sessionMinutes(serviceId)

  const now = istanbulNow()
  const earliest = dateStr === now.date ? now.minutes + SAME_DAY_LEAD_MIN : 0

  const slots: string[] = []
  for (let t = toMin(open); t <= lastStart; t += SLOT_STEP_MIN) {
    if (t >= earliest) slots.push(toHHMM(t))
  }
  return { slots, isSunday: day === 0 }
}
