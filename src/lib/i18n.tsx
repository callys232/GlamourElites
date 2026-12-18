import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { LanguageContext, translations, type Lang } from './languageContext'

const STORAGE_KEY = 'glamourelites_lang'

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'tr' || saved === 'en') return saved
  } catch {
    // Storage can be unavailable (privacy modes); fall through to the browser language.
  }
  return navigator.language?.toLowerCase().startsWith('tr') ? 'tr' : 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang)

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // Ignore: the choice just won't persist.
    }
  }, [lang])

  const toggleLang = useCallback(() => setLang(prev => (prev === 'en' ? 'tr' : 'en')), [])

  const value = useMemo(
    () => ({ lang, setLang, toggleLang, t: translations[lang] }),
    [lang, toggleLang],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
