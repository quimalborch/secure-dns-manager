"use client"

import { createContext, useContext } from "react"
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config"
import { dictionaries } from "@/lib/i18n/dictionaries"

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE)

export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LocaleContext value={locale}>{children}</LocaleContext>
}

export const useLocale = () => useContext(LocaleContext)

export const useDictionary = () => dictionaries[useLocale()]
