import emailjs from '@emailjs/browser'
import {
  EMAILJS_SERVICE_ID,
  EMAILJS_BOOKING_TEMPLATE,
  EMAILJS_NEWSLETTER_TEMPLATE,
  EMAILJS_CONTACT_TEMPLATE,
  EMAILJS_PUBLIC_KEY,
  EMAILJS_CUSTOMER_TEMPLATE,
} from './config'

/** Thrown when the EmailJS keys for a form are missing from .env, so callers never report a fake success. */
export class EmailNotConfiguredError extends Error {
  constructor(template: string) {
    super(`EmailJS is not configured for "${template}". Set the VITE_EMAILJS_* values in .env.`)
    this.name = 'EmailNotConfiguredError'
  }
}

async function send(template: string, templateName: string, params: Record<string, string>) {
  if (!EMAILJS_SERVICE_ID || !EMAILJS_PUBLIC_KEY || !template) {
    throw new EmailNotConfiguredError(templateName)
  }
  await emailjs.send(EMAILJS_SERVICE_ID, template, params, { publicKey: EMAILJS_PUBLIC_KEY })
}

/** Notifies the studio of a booking request. WhatsApp is the primary channel; this is a backup copy. */
export function sendBookingEmail(params: {
  name: string
  email: string
  phone: string
  service: string
  date: string
  notes: string
  reference?: string
}) {
  return send(EMAILJS_BOOKING_TEMPLATE, 'booking', {
    reference: params.reference ?? '',
    from_name: params.name,
    from_email: params.email,
    phone: params.phone,
    service: params.service,
    date: params.date,
    notes: params.notes || 'None',
    reply_to: params.email,
  })
}

export function sendNewsletterEmail(email: string) {
  return send(EMAILJS_NEWSLETTER_TEMPLATE, 'newsletter', { subscriber_email: email })
}

export function sendContactEmail(params: { name: string; email: string; subject: string; message: string }) {
  return send(EMAILJS_CONTACT_TEMPLATE, 'contact', {
    from_name: params.name,
    from_email: params.email,
    subject: params.subject,
    message: params.message,
    reply_to: params.email,
  })
}

/**
 * Any email to a customer: the booking receipt, and the confirmed / declined notice sent from the admin dashboard.
 * Subject and body are written in the customer's language by the caller, so one EmailJS template serves all of them.
 */
export function sendCustomerEmail(params: { toEmail: string; toName: string; subject: string; message: string }) {
  return send(EMAILJS_CUSTOMER_TEMPLATE, 'customer', {
    to_email: params.toEmail,
    to_name: params.toName,
    subject: params.subject,
    message: params.message,
  })
}
