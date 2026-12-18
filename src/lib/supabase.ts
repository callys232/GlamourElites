import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { SUPABASE_ANON_KEY, SUPABASE_URL } from './config'

/**
 * The Supabase client, or null when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set.
 * Without it the public site keeps working with its built-in photos; only the admin area and
 * saving bookings to the dashboard are unavailable.
 */
export const supabase: SupabaseClient | null =
  SUPABASE_URL && SUPABASE_ANON_KEY ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null

export const MEDIA_BUCKET = 'site-media'
