import { restInsert, supabaseConfigured } from './supabaseRest'
import type { Lang } from './languageContext'

export type BookingStatus = 'pending' | 'confirmed' | 'declined'

export type Booking = {
  id: string
  name: string
  email: string
  phone: string
  service: string
  service_label: string
  date: string // YYYY-MM-DD
  time: string // HH:MM
  notes: string
  lang: Lang
  status: BookingStatus
  admin_note: string
  /** Session length, so overlapping bookings can be counted against the studio's capacity. */
  duration_min: number
  reminder_sent_at: string | null
  created_at: string
  updated_at: string
}

export type NewBooking = Omit<Booking, 'status' | 'admin_note' | 'reminder_sent_at' | 'created_at' | 'updated_at'>

/** Short reference shown to the customer and the studio, e.g. "A1B2C3". */
export const bookingRef = (id: string) => id.replace(/-/g, '').slice(0, 6).toUpperCase()

/**
 * Saves a booking request so it appears in the admin dashboard.
 * Visitors may insert but not read bookings, so nothing is selected back.
 * Resolves false (without throwing) when Supabase is not configured.
 */
export async function saveBooking(b: NewBooking): Promise<boolean> {
  if (!supabaseConfigured) return false
  await restInsert('bookings', b)
  return true
}
