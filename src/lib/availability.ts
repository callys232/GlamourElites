import { restRpc, supabaseConfigured } from './supabaseRest'

/** Minutes since midnight, per date. Comes from the database's availability() function. */
type Range = { date: string; start: number; end: number }
export type Availability = { capacity: number; bookings: Range[]; closures: Range[] }

/** Nothing booked or closed: used when Supabase isn't set up or can't be reached. */
export const OPEN_AVAILABILITY: Availability = { capacity: Infinity, bookings: [], closures: [] }

export async function fetchAvailability(fromDate: string, toDate: string): Promise<Availability> {
  if (!supabaseConfigured) return OPEN_AVAILABILITY
  return restRpc<Availability>('availability', { from_date: fromDate, to_date: toDate })
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/**
 * Same rule as the database trigger: a time is free when it does not touch a closure and fewer than
 * `capacity` non-declined bookings overlap it. The database has the final say when the booking is saved.
 */
export function isSlotFree(av: Availability, date: string, time: string, durationMin: number) {
  const s = toMin(time)
  const e = s + durationMin
  const overlaps = (r: Range) => r.date === date && r.start < e && r.end > s
  if (av.closures.some(overlaps)) return false
  return av.bookings.filter(overlaps).length < av.capacity
}

/** Errors the database raises when a slot was taken or closed between choosing it and saving. */
export const isSlotTakenError = (err: unknown) =>
  err instanceof Error && /slot_full|slot_unavailable/.test(err.message)

/** The database refuses more open requests from the same phone or email, or a flood of requests. */
export const isTooManyError = (err: unknown) => err instanceof Error && /too_many_requests/.test(err.message)
