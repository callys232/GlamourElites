import { createContext, useContext } from 'react'
import { en } from './i18n/en'
import { tr } from './i18n/tr'
import type { Dict } from './i18n/types'

export type Lang = 'en' | 'tr'
export type Translations = Dict

export const translations: Record<Lang, Dict> = { en, tr }

export type LanguageContextValue = {
  lang: Lang
  setLang: (lang: Lang) => void
  toggleLang: () => void
  t: Translations
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}

/** Fills `{key}` placeholders: fmt('Book {service}', { service: 'Makeup' }). */
export function fmt(template: string, vars: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? `{${key}}`)
}

/** Display name for a service or package id, e.g. 'makeup' → 'Makeup' / 'Makyaj'. */
export function bookableName(t: Translations, id: string | null | undefined): string {
  if (!id) return ''
  if (id in t.services) return t.services[id as keyof Translations['services']].name
  if (id in t.packages) return t.packages[id as keyof Translations['packages']].label
  return id
}
