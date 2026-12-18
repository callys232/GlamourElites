import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronLeft, MessageCircle } from 'lucide-react'
import { buildWhatsAppUrl, normalizePhone } from '../lib/config'
import { sendBookingEmail, sendCustomerEmail } from '../lib/emailService'
import { bookingRef, saveBooking, type NewBooking } from '../lib/bookings'
import { receiptEmail } from '../lib/customerMessages'
import { uuid } from '../lib/uuid'
import {
  PACKAGE_IDS, SERVICE_IDS, getStudioTimeSlots, packagePrice, serviceFromPrice, blockMinutes, upcomingDates, STUDIO_HOURS,
} from '../lib/bookingSlots'
import { OPEN_AVAILABILITY, fetchAvailability, isSlotFree, isSlotTakenError, isTooManyError, type Availability } from '../lib/availability'
import { bookableName, fmt, useLanguage } from '../lib/languageContext'
import KvkkConsent from './KvkkConsent'

type Details = { name: string; email: string; phone: string; notes: string }
type Step = 'service' | 'time' | 'details'
type Outcome = 'opened' | 'blocked'

/** How many days ahead the day picker offers. Later dates go through WhatsApp. */
const DAYS_AHEAD = 21
/** Longest wait for the booking to be saved before WhatsApp opens anyway. */
const SAVE_TIMEOUT_MS = 8000

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))])

const inputCls = `w-full px-4 py-3 rounded-xl bg-[#2a1245] text-white text-sm
  placeholder-gray-400 border border-white/10
  focus:outline-none focus:ring-2 focus:ring-[#d4af37]/50 focus:border-[#d4af37]/40
  hover:border-white/20 transition-all duration-200`
const labelCls = 'text-sm text-gray-300 mb-1.5 block'

/**
 * Guided booking: 1) service → 2) day & time → 3) details.
 * Shared by the Book page and the booking modal (which skips step 1 when the service is known).
 * Full and closed times are hidden using the database's availability().
 * On submit a tab opens synchronously inside the click (so browsers allow it), the booking is saved —
 * the database refuses it if someone else just took the last place — and only then is the tab sent to
 * WhatsApp. The studio's email copy and the customer's receipt follow and never block the booking.
 */
export default function BookingForm({
  variant,
  fixedServiceId,
  initialServiceId,
  onDone,
}: {
  variant: 'page' | 'modal'
  /** When set, the service is preselected and the service step is skipped. */
  fixedServiceId?: string | null
  /** Preselects a service (e.g. from /book?service=makeup) but still lets the visitor change it. */
  initialServiceId?: string | null
  onDone?: () => void
}) {
  const { t, lang } = useLanguage()
  const steps: Step[] = fixedServiceId ? ['time', 'details'] : ['service', 'time', 'details']

  const startService = fixedServiceId ?? initialServiceId ?? ''
  const [step, setStep] = useState<Step>(startService ? 'time' : steps[0])
  const [service, setService] = useState(startService)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [details, setDetails] = useState<Details>({ name: '', email: '', phone: '', notes: '' })
  const [kvkk, setKvkk] = useState(false)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [waUrl, setWaUrl] = useState('')
  const [ref, setRef] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [slotTaken, setSlotTaken] = useState(false)
  const [phoneError, setPhoneError] = useState(false)
  const [tooMany, setTooMany] = useState(false)
  /** Shown only once the receipt email has actually been accepted for delivery. */
  const [receiptTo, setReceiptTo] = useState('')
  const [av, setAv] = useState<Availability>(OPEN_AVAILABILITY)

  const headingRef = useRef<HTMLHeadingElement>(null)
  const shown = useRef(`${step}|${outcome}`)

  // When the step (or result) changes, move focus and scroll to its heading. Comparing with the
  // last shown value (rather than a "first render" flag) stays correct under StrictMode's double effects.
  useEffect(() => {
    const key = `${step}|${outcome}`
    if (shown.current === key) return
    shown.current = key
    headingRef.current?.focus({ preventScroll: true })
    headingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [step, outcome])

  const stepIndex = steps.indexOf(step)
  const go = (s: Step) => setStep(s)
  const next = () => go(steps[stepIndex + 1])
  const back = () => go(steps[stepIndex - 1])

  const days = upcomingDates(DAYS_AHEAD)
  const firstDay = days[0].date
  const lastDay = days[days.length - 1].date

  // Refresh whenever the visitor reaches the time step, so the times shown are current.
  useEffect(() => {
    if (step !== 'time') return
    let live = true
    fetchAvailability(firstDay, lastDay)
      .then(a => { if (live) setAv(a) })
      .catch(err => console.warn('Availability not loaded; showing all times.', err))
    return () => { live = false }
  }, [step, firstDay, lastDay])

  const serviceLabel = bookableName(t, service)
  const duration = blockMinutes(service)
  const freeSlots = (d: string) => getStudioTimeSlots(d, service).slots.filter(s => isSlotFree(av, d, s, duration))
  const { isSunday } = getStudioTimeSlots(date, service)
  const slots = date ? freeSlots(date) : []
  const locale = lang === 'tr' ? 'tr-TR' : 'en-GB'
  const monthName = (m: number) => new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2000, m, 1)))
  const longDate = (d: string) =>
    d ? new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`)) : ''

  const chooseService = (id: string) => {
    setService(id)
    setTime('') // valid times depend on the session length
    next()
  }

  const chooseDate = (d: string) => {
    setDate(d)
    setTime('')
    setSlotTaken(false)
  }

  const handle = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.target.name === 'phone') setPhoneError(false)
    setDetails(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!kvkk || !date || !time || submitting) return

    // Reject numbers we can't turn into a WhatsApp chat, before anything opens.
    const phoneDigits = normalizePhone(details.phone)
    if (!phoneDigits) {
      setPhoneError(true)
      document.getElementById(`${variant}-phone`)?.focus()
      return
    }
    const phone = `+${phoneDigits}`
    setTooMany(false)

    const id = uuid()
    const reference = bookingRef(id)
    const dateTime = `${date} ${time}`
    const m = t.whatsappMsg
    const message = [
      fmt(m.booking, { service: serviceLabel || m.generalService }),
      '',
      `*${m.reference}:* ${reference}`,
      `*${m.name}:* ${details.name}`,
      `*${m.email}:* ${details.email}`,
      `*${m.phone}:* ${phone}`,
      `*${m.dateTime}:* ${longDate(date)}, ${time} (${dateTime})`,
      `*${m.notes}:* ${details.notes || m.none}`,
    ].join('\n')
    const url = buildWhatsAppUrl(message)

    // Must run before any await: a window opened later loses the click's user-activation.
    // It stays blank until the slot is secured, then goes to WhatsApp.
    const win = window.open('', '_blank')
    if (win) win.opener = null

    const booking: NewBooking = {
      id,
      name: details.name.trim(),
      email: details.email.trim(),
      phone,
      service,
      service_label: serviceLabel,
      date,
      time,
      notes: details.notes.trim(),
      lang,
      duration_min: duration,
    }

    setSubmitting(true)
    try {
      await withTimeout(saveBooking(booking), SAVE_TIMEOUT_MS)
    } catch (err) {
      if (isSlotTakenError(err)) {
        win?.close()
        setSubmitting(false)
        setSlotTaken(true)
        setTime('')
        go('time') // the time step reloads availability
        return
      }
      if (isTooManyError(err)) {
        win?.close()
        setSubmitting(false)
        setTooMany(true)
        return
      }
      // Network trouble or Supabase not set up: the WhatsApp message still reaches the studio.
      console.warn('Booking not saved to the dashboard:', err)
    }
    setSubmitting(false)

    if (win) win.location.href = url
    setWaUrl(url)
    setOutcome(win ? 'opened' : 'blocked')
    setRef(reference)

    sendBookingEmail({
      name: details.name,
      email: details.email,
      phone,
      service: serviceLabel || 'General',
      date: dateTime,
      notes: details.notes,
      reference,
    }).catch(err => console.warn('Booking email copy not sent:', err))
    sendCustomerEmail({
      toEmail: booking.email,
      toName: booking.name,
      ...receiptEmail({ ...booking, status: 'pending', admin_note: '' }),
    })
      .then(() => setReceiptTo(booking.email))
      .catch(err => console.warn('Booking receipt not emailed to the customer:', err))
  }

  const reset = () => {
    setService(fixedServiceId ?? '')
    setDate('')
    setTime('')
    setDetails({ name: '', email: '', phone: '', notes: '' })
    setKvkk(false)
    setOutcome(null)
    setSlotTaken(false)
    setTooMany(false)
    setReceiptTo('')
    setStep(steps[0])
  }

  /* ───────────── Success ───────────── */
  if (outcome) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-6" role="status">
        <div className="w-14 h-14 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/40 flex items-center justify-center mx-auto mb-4">
          <Check className="text-[#d4af37]" size={26} aria-hidden />
        </div>
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold text-[#d4af37] font-serif outline-none">{t.book.successTitle}</h2>
        <p className="text-gray-300 text-sm mt-3 leading-relaxed max-w-sm mx-auto">
          {outcome === 'opened' ? t.book.successOpened : t.book.successBlocked}
        </p>
        <p className="text-gray-400 text-sm mt-2 leading-relaxed max-w-sm mx-auto">
          {t.book.confirmNote}{receiptTo && ` ${fmt(t.book.receiptSent, { email: receiptTo })}`}
        </p>
        {ref && <p className="text-xs text-[#d4af37] font-semibold tracking-widest mt-3">{fmt(t.book.reference, { ref })}</p>}
        <Summary serviceLabel={serviceLabel} date={longDate(date)} time={time} title={t.book.summary} />
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <a href={waUrl} target="_blank" rel="noopener noreferrer"
            className={`btn ${outcome === 'blocked' ? 'btn-whatsapp' : 'btn-secondary'}`}>
            <MessageCircle size={18} aria-hidden /> {t.common.openWhatsapp}
          </a>
          <button type="button" onClick={onDone ?? reset} className="btn btn-secondary">
            {onDone ? t.common.done : t.book.another}
          </button>
        </div>
      </motion.div>
    )
  }

  /* ───────────── Steps ───────────── */
  const stepTitle = { service: t.book.chooseService, time: t.book.chooseDay, details: t.book.yourDetails }[step]
  const stepNames = fixedServiceId ? t.book.steps.slice(1) : t.book.steps

  return (
    <div>
      {/* Progress */}
      <ol className="flex items-center gap-2 mb-5" aria-label={fmt(t.book.stepOf, { n: String(stepIndex + 1), total: String(steps.length) })}>
        {stepNames.map((name, i) => (
          <li key={name} className="flex-1">
            <div className={`h-1 rounded-full transition-colors duration-300 ${i <= stepIndex ? 'bg-[#d4af37]' : 'bg-white/10'}`} />
            <p className={`mt-1.5 text-xs ${i === stepIndex ? 'text-[#d4af37] font-semibold' : 'text-gray-400'}`}
              aria-current={i === stepIndex ? 'step' : undefined}>
              {name}
            </p>
          </li>
        ))}
      </ol>

      <h2 ref={headingRef} tabIndex={-1} className="text-lg md:text-xl font-bold font-serif mb-4 outline-none">{stepTitle}</h2>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.2 }}
        >
          {step === 'service' && (
            <div className="space-y-5">
              <ServiceGroup title={t.book.servicesGroup}>
                {SERVICE_IDS.map(id => {
                  const price = serviceFromPrice(id)
                  return (
                    <OptionCard key={id} selected={service === id} onClick={() => chooseService(id)}
                      title={t.services[id].name}
                      meta={[t.services[id].duration, price && fmt(t.book.from, { price })].filter(Boolean).join(' · ')} />
                  )
                })}
              </ServiceGroup>
              <ServiceGroup title={t.book.packagesGroup}>
                {PACKAGE_IDS.map(id => (
                  <OptionCard key={id} selected={service === id} onClick={() => chooseService(id)}
                    title={t.packages[id].label}
                    meta={`${packagePrice(id).price} · ${t.packages[id].subtitle}`} />
                ))}
              </ServiceGroup>
            </div>
          )}

          {step === 'time' && (
            <div className="space-y-5">
              {serviceLabel && !fixedServiceId && (
                <SelectedRow label={serviceLabel} change={t.book.change} onChange={() => go('service')} />
              )}

              {/* Day picker: swipeable strip on phones, 7-column calendar grid from sm up */}
              <div className="-mx-1 flex gap-2 overflow-x-auto pb-2 px-1 snap-x scrollbar-hide sm:mx-0 sm:px-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:pb-0"
                role="group" aria-label={t.book.chooseDay}>
                {days.map(d => {
                  const free = freeSlots(d.date).length > 0
                  const byAppt = STUDIO_HOURS[d.weekday].byAppointment
                  return (
                    <button
                      key={d.date}
                      type="button"
                      disabled={!free}
                      aria-pressed={date === d.date}
                      onClick={() => chooseDate(d.date)}
                      className="chip snap-start shrink-0 w-[68px] sm:w-auto py-2.5 flex flex-col items-center"
                    >
                      <span className="text-xs">{t.daysShort[d.weekday]}</span>
                      <span className="text-lg font-bold leading-tight">{d.day}</span>
                      <span className="text-xs truncate max-w-full px-1">{byAppt ? t.book.byAppointmentShort : monthName(d.month)}</span>
                    </button>
                  )
                })}
              </div>
              <p className="text-xs text-gray-400 -mt-2">{t.book.laterDate}</p>

              {slotTaken && (
                <p role="alert" className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
                  {t.book.slotTaken}
                </p>
              )}

              {/* Time chips */}
              <div>
                <p className="text-sm text-gray-300 mb-2">{date ? `${t.book.chooseTime} · ${longDate(date)}` : t.book.chooseTime}</p>
                {!date ? (
                  <p className="text-sm text-gray-400">{t.book.pickDayFirst}</p>
                ) : slots.length === 0 ? (
                  <p className="text-sm text-gray-400">{t.book.noSlots}</p>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2" role="group" aria-label={t.book.chooseTime}>
                    {slots.map(slot => (
                      <button key={slot} type="button" aria-pressed={time === slot} onClick={() => setTime(slot)}
                        className="chip py-2.5 text-sm font-semibold">
                        {slot}
                      </button>
                    ))}
                  </div>
                )}
                {isSunday && <p className="text-xs text-[#d4af37] mt-3">{t.book.sundayNote}</p>}
              </div>

              <NavButtons
                backLabel={stepIndex > 0 ? t.book.back : undefined}
                onBack={back}
                nextLabel={t.book.continue}
                nextDisabled={!date || !time}
                onNext={next}
              />
            </div>
          )}

          {step === 'details' && (
            <form onSubmit={submit} className="space-y-4">
              <Summary serviceLabel={serviceLabel} date={longDate(date)} time={time} title={t.book.summary}
                changeLabel={t.book.change} onChange={() => go('time')} />

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor={`${variant}-name`} className={labelCls}>{t.book.fullName}</label>
                  <input id={`${variant}-name`} name="name" value={details.name} onChange={handle} autoComplete="name"
                    placeholder={t.book.namePlaceholder} required className={inputCls} />
                </div>
                <div>
                  <label htmlFor={`${variant}-phone`} className={labelCls}>{t.book.phone}</label>
                  <input id={`${variant}-phone`} name="phone" value={details.phone} onChange={handle} type="tel" autoComplete="tel"
                    inputMode="tel" placeholder={t.book.phonePlaceholder} required className={inputCls}
                    aria-invalid={phoneError || undefined} aria-describedby={phoneError ? `${variant}-phone-error` : undefined} />
                  {phoneError && (
                    <p id={`${variant}-phone-error`} role="alert" className="text-xs text-amber-200 mt-1.5">{t.book.phoneInvalid}</p>
                  )}
                </div>
              </div>
              <div>
                <label htmlFor={`${variant}-email`} className={labelCls}>{t.book.email}</label>
                <input id={`${variant}-email`} name="email" value={details.email} onChange={handle} type="email" autoComplete="email"
                  placeholder={t.book.emailPlaceholder} required className={inputCls} />
              </div>
              <div>
                <label htmlFor={`${variant}-notes`} className={labelCls}>{t.book.notes}</label>
                <textarea id={`${variant}-notes`} name="notes" value={details.notes} onChange={handle}
                  placeholder={t.book.notesPlaceholder} rows={3} className={`${inputCls} resize-none`} />
              </div>

              <KvkkConsent checked={kvkk} onChange={setKvkk} />

              {tooMany && (
                <p role="alert" className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">{t.book.tooMany}</p>
              )}

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={back} className="btn btn-secondary px-4" aria-label={t.book.back}>
                  <ChevronLeft size={18} aria-hidden />
                </button>
                <button type="submit" disabled={submitting} className="btn btn-primary flex-1">
                  <MessageCircle size={18} aria-hidden />{submitting ? t.common.sending : t.book.confirm}
                </button>
              </div>
              <p className="text-xs text-gray-400 text-center">{t.book.redirectNote}</p>
            </form>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* ───────────── Small building blocks ───────────── */

function ServiceGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">{title}</p>
      <div className="grid sm:grid-cols-2 gap-2.5">{children}</div>
    </div>
  )
}

function OptionCard({ title, meta, selected, onClick }: { title: string; meta: string; selected: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={selected}
      className={`text-left rounded-xl border px-4 py-3 transition-all duration-150
        ${selected ? 'border-[#d4af37] bg-[#d4af37]/10' : 'border-white/10 bg-white/[0.03] hover:border-[#d4af37]/50 hover:bg-white/[0.06]'}`}>
      <span className="block text-sm font-semibold text-white">{title}</span>
      <span className="block text-xs text-gray-400 mt-0.5">{meta}</span>
    </button>
  )
}

function SelectedRow({ label, change, onChange }: { label: string; change: string; onChange: () => void }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/[0.07] px-4 py-2.5">
      <span className="text-sm font-semibold">{label}</span>
      <button type="button" onClick={onChange} className="text-xs text-[#d4af37] underline underline-offset-2">{change}</button>
    </div>
  )
}

function NavButtons({ backLabel, onBack, nextLabel, nextDisabled, onNext }: {
  backLabel?: string; onBack: () => void; nextLabel: string; nextDisabled: boolean; onNext: () => void
}) {
  return (
    <div className="flex gap-3 pt-1">
      {backLabel && (
        <button type="button" onClick={onBack} className="btn btn-secondary px-4" aria-label={backLabel}>
          <ChevronLeft size={18} aria-hidden />
        </button>
      )}
      <button type="button" onClick={onNext} disabled={nextDisabled} className="btn btn-primary flex-1">{nextLabel}</button>
    </div>
  )
}

function Summary({ serviceLabel, date, time, title, changeLabel, onChange }: {
  serviceLabel: string; date: string; time: string; title: string; changeLabel?: string; onChange?: () => void
}) {
  return (
    <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-widest text-gray-400">{title}</p>
        {onChange && (
          <button type="button" onClick={onChange} className="text-xs text-[#d4af37] underline underline-offset-2">{changeLabel}</button>
        )}
      </div>
      {serviceLabel && <p className="text-sm font-semibold mt-1">{serviceLabel}</p>}
      <p className="text-sm text-gray-300">{date}{time && ` · ${time}`}</p>
    </div>
  )
}
