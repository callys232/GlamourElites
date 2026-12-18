import { BUSINESS } from '../lib/config'
import { useLanguage } from '../lib/languageContext'
import { KVKK_LAST_UPDATED, kvkkNotice } from '../lib/i18n/kvkkNotice'

export default function KvkkPage() {
  const { lang } = useLanguage()
  const notice = kvkkNotice(lang, { legalName: BUSINESS.legalName, address: BUSINESS.address, email: BUSINESS.email })

  return (
    <section className="bg-[#0c0000] text-white py-16">
      <article className="max-w-3xl mx-auto px-5">
        <h1 className="text-3xl md:text-4xl font-extrabold font-serif mb-3">{notice.title}</h1>
        <p className="text-xs text-gray-400 mb-8">
          {notice.updated}: {KVKK_LAST_UPDATED}
        </p>
        <p className="text-sm text-gray-300 leading-relaxed mb-10">{notice.intro}</p>

        <div className="space-y-8">
          {notice.sections.map(section => (
            <section key={section.heading}>
              <h2 className="text-lg font-bold text-[#d4af37] mb-3">{section.heading}</h2>
              {section.body && <p className="text-sm text-gray-300 leading-relaxed">{section.body}</p>}
              {section.items && (
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-gray-300 leading-relaxed">
                  {section.items.map(item => <li key={item}>{item}</li>)}
                </ul>
              )}
            </section>
          ))}
        </div>
      </article>
    </section>
  )
}
