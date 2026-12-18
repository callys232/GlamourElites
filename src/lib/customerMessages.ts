import { BUSINESS, SITE_URL, buildWhatsAppUrlTo } from './config'
import { bookableName, fmt, translations } from './languageContext'
import { bookingRef, type Booking } from './bookings'

type BookingLike = Pick<Booking, 'id' | 'name' | 'phone' | 'service' | 'service_label' | 'date' | 'time' | 'lang' | 'status' | 'admin_note'>

/** Placeholder values for a booking, written in the customer's language. */
function vars(b: BookingLike) {
  const t = translations[b.lang]
  const locale = b.lang === 'tr' ? 'tr-TR' : 'en-GB'
  const date = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${b.date}T00:00:00Z`))
  return {
    t,
    v: {
      name: b.name.split(' ')[0] || b.name,
      service: bookableName(t, b.service) || b.service_label || t.whatsappMsg.generalService,
      date,
      time: b.time,
      ref: bookingRef(b.id),
      phone: BUSINESS.phoneDisplay,
      address: BUSINESS.address,
      site: SITE_URL,
    },
  }
}

/** The "we received your request" email sent as soon as a customer books. */
export function receiptEmail(b: BookingLike) {
  const { t, v } = vars(b)
  return { subject: fmt(t.customerMsg.receiptSubject, v), message: fmt(t.customerMsg.receiptBody, v) }
}

/** The email sent when the admin confirms or declines. Null for a pending booking. */
export function statusEmail(b: BookingLike) {
  if (b.status === 'pending') return null
  const { t, v } = vars(b)
  const m = t.customerMsg
  const note = b.admin_note.trim() ? fmt(m.noteLine, { note: b.admin_note.trim() }) : ''
  return b.status === 'confirmed'
    ? { subject: fmt(m.confirmedSubject, v), message: fmt(m.confirmedBody, { ...v, note }) }
    : { subject: fmt(m.declinedSubject, v), message: fmt(m.declinedBody, { ...v, note }) }
}

/** A wa.me link to the customer with a message that matches the booking's status. */
export function customerWhatsAppUrl(b: BookingLike) {
  const { t, v } = vars(b)
  const m = t.customerMsg
  const note = b.admin_note.trim() ? fmt(m.waNote, { note: b.admin_note.trim() }) : ''
  const template = b.status === 'confirmed' ? m.waConfirmed : b.status === 'declined' ? m.waDeclined : m.waPending
  return buildWhatsAppUrlTo(b.phone, fmt(template, { ...v, note }))
}
