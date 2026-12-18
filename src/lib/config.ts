// `||` (not `??`) so an empty value in .env falls back to the default too.
const env = (key: string, fallback = '') => (import.meta.env[key] as string | undefined) || fallback

export const WHATSAPP_NUMBER = env('VITE_WHATSAPP_NUMBER', '905000000000')
export const EMAILJS_SERVICE_ID = env('VITE_EMAILJS_SERVICE_ID')
export const EMAILJS_BOOKING_TEMPLATE = env('VITE_EMAILJS_BOOKING_TEMPLATE')
export const EMAILJS_NEWSLETTER_TEMPLATE = env('VITE_EMAILJS_NEWSLETTER_TEMPLATE')
export const EMAILJS_CONTACT_TEMPLATE = env('VITE_EMAILJS_CONTACT_TEMPLATE')
export const EMAILJS_PUBLIC_KEY = env('VITE_EMAILJS_PUBLIC_KEY')
/** One template for every email to a customer (booking receipt, confirmed, declined): To = {{to_email}}, Subject = {{subject}}, body = {{message}}. */
export const EMAILJS_CUSTOMER_TEMPLATE = env('VITE_EMAILJS_CUSTOMER_TEMPLATE')

export const SUPABASE_URL = env('VITE_SUPABASE_URL')
export const SUPABASE_ANON_KEY = env('VITE_SUPABASE_ANON_KEY')
/** Public address of the site, used in shared posts and emails. Falls back to the current origin. */
export const SITE_URL = env('VITE_SITE_URL', typeof window !== 'undefined' ? window.location.origin : '')

/** Public business details. Set these in .env so nothing is hardcoded in components. */
export const BUSINESS = {
  name: 'Glamour Elites',
  legalName: env('VITE_LEGAL_NAME', 'Glamour Elites'),
  phoneDisplay: env('VITE_PHONE_DISPLAY', '+90 500 000 00 00'),
  phoneHref: `tel:+${WHATSAPP_NUMBER}`,
  email: env('VITE_CONTACT_EMAIL', 'hello@glamourelites.com'),
  address: env('VITE_ADDRESS', 'Istanbul, Turkey'),
  /** Claims shown on the site only when set, so nothing unproven is published by default. */
  foundedYear: env('VITE_FOUNDED_YEAR'),
  clientCount: env('VITE_CLIENT_COUNT'),
  socials: {
    instagram: env('VITE_INSTAGRAM_URL'),
    tiktok: env('VITE_TIKTOK_URL'),
    facebook: env('VITE_FACEBOOK_URL'),
  },
}

export const MAPS_URL = `https://maps.google.com/?q=${encodeURIComponent(BUSINESS.address)}`
export const MAPS_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(BUSINESS.address)}&z=14&output=embed`

export function buildWhatsAppUrl(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

/**
 * Turns a number typed by a customer into the digits wa.me expects (country code, no +), or null when
 * the number can't be read unambiguously. Accepted:
 * - international: "+44 7700 900123", "0044…" (8–15 digits after the code prefix)
 * - Turkish national: "0532 111 22 33" or "532 111 22 33" (area codes start with 2, 3, 4, 5 or 8)
 * A local foreign number such as UK "07700 900123" is rejected rather than guessed as Turkish.
 */
export function normalizePhone(phone: string): string | null {
  const trimmed = phone.trim()
  const d = trimmed.replace(/\D/g, '')
  if (trimmed.startsWith('+')) return d.length >= 8 && d.length <= 15 ? d : null
  if (d.startsWith('00')) return d.length >= 10 && d.length <= 17 ? d.slice(2) : null
  if (/^90[2-58]\d{9}$/.test(d)) return d // Turkish number with the country code but no +
  if (/^0[2-58]\d{9}$/.test(d)) return `90${d.slice(1)}`
  if (/^[2-58]\d{9}$/.test(d)) return `90${d}`
  return null
}

/** Digits for wa.me. Numbers saved before validation existed fall back to their raw digits. */
export function waDigits(phone: string) {
  return normalizePhone(phone) ?? phone.replace(/\D/g, '')
}

/** A WhatsApp chat with any number (e.g. a customer), with the message filled in. */
export function buildWhatsAppUrlTo(phone: string, message: string) {
  return `https://wa.me/${waDigits(phone)}?text=${encodeURIComponent(message)}`
}
