/** To add a language: list it here and give it a dictionary in ./dictionaries. */
export const LOCALES = { en: "English", es: "Español" } as const

export type Locale = keyof typeof LOCALES

export const DEFAULT_LOCALE: Locale = "en"
export const LOCALE_COOKIE = "locale"
export const LOCALE_SECONDS = 365 * 24 * 60 * 60

export const isLocale = (value: string | undefined): value is Locale =>
  value !== undefined && Object.hasOwn(LOCALES, value)

/** The best supported match for an Accept-Language header. */
export function matchLocale(header: string | null): Locale {
  const wanted = (header ?? "")
    .split(",")
    .map((entry) => {
      const [tag, ...params] = entry.trim().split(";")
      const quality = params.map((param) => param.trim()).find((param) => param.startsWith("q="))
      return { language: tag.split("-")[0].toLowerCase(), quality: quality ? Number(quality.slice(2)) : 1 }
    })
    .filter(({ quality }) => quality > 0)
    .sort((a, b) => b.quality - a.quality)

  return wanted.map(({ language }) => language).find(isLocale) ?? DEFAULT_LOCALE
}
