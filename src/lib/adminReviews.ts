import { supabase } from './supabase'
import type { Testimonial } from './testimonials'

function client() {
  if (!supabase) throw new Error('Supabase is not configured')
  return supabase
}

export async function listAllTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await client().from('testimonials').select('*')
    .order('visible').order('sort_order').order('created_at', { ascending: false })
  if (error) throw error
  return data as Testimonial[]
}

export async function setTestimonialVisible(id: string, visible: boolean) {
  const { error } = await client().from('testimonials').update({ visible }).eq('id', id)
  if (error) throw error
}

export async function addTestimonial(t: Pick<Testimonial, 'name' | 'text' | 'service' | 'rating' | 'lang'>) {
  const { error } = await client().from('testimonials').insert({ ...t, visible: true })
  if (error) throw error
}

export async function deleteTestimonial(id: string) {
  const { error } = await client().from('testimonials').delete().eq('id', id)
  if (error) throw error
}
