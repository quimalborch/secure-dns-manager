/**
 * To add a language: list it here, give it a dictionary in ./dictionaries and
 * a flag in components/flag.tsx. The menu keeps this order.
 */
export const LOCALES = {
  ca: "Català",
  cs: "Čeština",
  da: "Dansk",
  de: "Deutsch",
  en: "English",
  es: "Español",
  eu: "Euskara",
  fr: "Français",
  gl: "Galego",
  it: "Italiano",
  nl: "Nederlands",
  nb: "Norsk",
  pl: "Polski",
  pt: "Português",
  ro: "Română",
  fi: "Suomi",
  sv: "Svenska",
  tr: "Türkçe",
  el: "Ελληνικά",
  ru: "Русский",
  uk: "Українська",
  zh: "简体中文",
  ja: "日本語",
  ko: "한국어",
} as const

export type Locale = keyof typeof LOCALES

export const DEFAULT_LOCALE: Locale = "en"
export const LOCALE_COOKIE = "locale"
export const LOCALE_SECONDS = 365 * 24 * 60 * 60

/** Other codes browsers send for a language listed above. */
const ALIASES: Record<string, Locale> = { no: "nb", nn: "nb" }

export const isLocale = (value: string | undefined): value is Locale =>
  value !== undefined && Object.hasOwn(LOCALES, value)

/** The best supported match for an Accept-Language header. */
export function matchLocale(header: string | null): Locale {
  const wanted = (header ?? "")
    .split(",")
    .map((entry) => {
      const [tag, ...params] = entry.trim().split(";")
      const quality = params.map((param) => param.trim()).find((param) => param.startsWith("q="))
      const language = tag.split("-")[0].toLowerCase()
      return { language: ALIASES[language] ?? language, quality: quality ? Number(quality.slice(2)) : 1 }
    })
    .filter(({ quality }) => quality > 0)
    .sort((a, b) => b.quality - a.quality)

  return wanted.map(({ language }) => language).find(isLocale) ?? DEFAULT_LOCALE
}
