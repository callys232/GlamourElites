import { restInsert, restSelect, supabaseConfigured } from './supabaseRest'
import type { Lang } from './languageContext'

export type Testimonial = {
  id: string
  name: string
  text: string
  service: string
  rating: number
  lang: Lang
  visible: boolean
  sort_order: number
  created_at: string
}

/** Approved reviews for the site, in the admin's chosen order (newest first within the same position). */
export async function fetchApprovedTestimonials(): Promise<Testimonial[]> {
  if (!supabaseConfigured) return []
  return restSelect<Testimonial>('testimonials', 'select=*&visible=eq.true&order=sort_order,created_at.desc&limit=12')
}

/** A visitor's review. Saved hidden; it appears once an admin approves it. */
export async function submitTestimonial(review: Pick<Testimonial, 'name' | 'text' | 'service' | 'rating' | 'lang'>) {
  if (!supabaseConfigured) throw new Error('Reviews are not set up yet')
  await restInsert('testimonials', { ...review, visible: false, sort_order: 0 })
}
