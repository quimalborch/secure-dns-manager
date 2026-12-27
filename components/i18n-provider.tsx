"use client"

import { createContext, useContext } from "react"
import type { Locale } from "@/lib/i18n/config"
import type { Dictionary } from "@/lib/i18n/en"

interface I18n {
  locale: Locale
  /** Only the language in use, so the browser doesn't download the rest. */
  dictionary: Dictionary
}

const I18nContext = createContext<I18n | null>(null)

export function I18nProvider({ locale, dictionary, children }: I18n & { children: React.ReactNode }) {
  return <I18nContext value={{ locale, dictionary }}>{children}</I18nContext>
}

function useI18n() {
  const i18n = useContext(I18nContext)
  if (!i18n) throw new Error("I18nProvider is missing")
  return i18n
}

export const useLocale = () => useI18n().locale

export const useDictionary = () => useI18n().dictionary
