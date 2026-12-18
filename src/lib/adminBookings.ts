import { supabase } from './supabase'
import type { Booking, BookingStatus } from './bookings'

/* Admin only: RLS rejects these for anyone not in public.admins. Kept apart from bookings.ts so visitors never load supabase-js. */

export async function listBookings(): Promise<Booking[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(2000)
  if (error) throw error
  return data as Booking[]
}

export async function setBookingStatus(id: string, status: BookingStatus, adminNote: string): Promise<Booking> {
  if (!supabase) throw new Error('Supabase is not configured')
  const { data, error } = await supabase
    .from('bookings')
    .update({ status, admin_note: adminNote, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as Booking
}

export async function deleteBooking(id: string) {
  if (!supabase) throw new Error('Supabase is not configured')
  const { error } = await supabase.from('bookings').delete().eq('id', id)
  if (error) throw error
}
