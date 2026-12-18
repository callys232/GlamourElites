import { supabase } from './supabase'

function client() {
  if (!supabase) throw new Error('Supabase is not configured')
  return supabase
}

export type Closure = { id: string; date: string; start_time: string | null; end_time: string | null; reason: string }

type NumberSetting = 'capacity' | 'pending_hold_hours'
const DEFAULTS: Record<NumberSetting, number> = { capacity: 1, pending_hold_hours: 24 }

export async function getSetting(key: NumberSetting): Promise<number> {
  const { data, error } = await client().from('settings').select('value').eq('key', key).maybeSingle()
  if (error) throw error
  return Number(data?.value ?? DEFAULTS[key]) || DEFAULTS[key]
}

export async function setSetting(key: NumberSetting, n: number) {
  const { error } = await client().from('settings')
    .upsert({ key, value: n, updated_at: new Date().toISOString() })
  if (error) throw error
}

export async function listClosures(fromDate: string): Promise<Closure[]> {
  const { data, error } = await client().from('closures').select('*')
    .gte('date', fromDate).order('date').order('start_time', { nullsFirst: true })
  if (error) throw error
  return data as Closure[]
}

export async function addClosure(c: Omit<Closure, 'id'>) {
  const { error } = await client().from('closures').insert(c)
  if (error) throw error
}

export async function deleteClosure(id: string) {
  const { error } = await client().from('closures').delete().eq('id', id)
  if (error) throw error
}

/** Sends tomorrow's reminders now instead of waiting for 18:00. Returns how many were sent. */
export async function sendRemindersNow(): Promise<number> {
  const { data, error } = await client().rpc('send_due_reminders')
  if (error) throw error
  return data as number
}
