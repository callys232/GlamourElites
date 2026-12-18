import { useLanguage } from '../lib/languageContext'

/**
 * KVKK consent checkbox. `consent` covers handling a booking/contact request
 * (including transfer abroad via WhatsApp/EmailJS); `marketing` covers newsletter emails.
 * The notice opens in a new tab so a half-filled form isn't lost.
 */
export default function KvkkConsent({
  checked,
  onChange,
  kind = 'consent',
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  kind?: 'consent' | 'marketing'
}) {
  const { t } = useLanguage()
  const before = kind === 'marketing' ? t.kvkk.marketingBefore : t.kvkk.consentBefore
  const after = kind === 'marketing' ? t.kvkk.marketingAfter : t.kvkk.consentAfter

  return (
    <label className="flex items-start gap-2.5 text-xs text-gray-400 cursor-pointer select-none leading-relaxed">
      <input
        type="checkbox"
        required
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 rounded border-white/20 bg-[#2a1245] accent-[#d4af37] shrink-0 cursor-pointer"
      />
      <span>
        {before}
        <a
          href="/kvkk"
          target="_blank"
          rel="noopener"
          className="text-[#d4af37] underline underline-offset-2 hover:text-yellow-300"
          onClick={e => e.stopPropagation()}
        >
          {t.kvkk.notice}
        </a>
        {after}
      </span>
    </label>
  )
}
