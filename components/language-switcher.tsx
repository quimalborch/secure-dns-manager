"use client"

import { useRouter } from "next/navigation"
import { ChevronDown } from "lucide-react"
import { Glass } from "@/components/glass"
import { useDictionary, useLocale } from "@/components/i18n-provider"
import { LOCALE_COOKIE, LOCALE_SECONDS, LOCALES } from "@/lib/i18n/config"

/** Shows the short code; the invisible select on top lists the full names. */
export function LanguageSwitcher() {
  const locale = useLocale()
  const t = useDictionary()
  const router = useRouter()

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    document.cookie = `${LOCALE_COOKIE}=${e.target.value}; path=/; max-age=${LOCALE_SECONDS}; samesite=lax`
    router.refresh()
  }

  return (
    <Glass
      className="rounded-full has-[select:focus-visible]:ring-2 has-[select:focus-visible]:ring-primary"
      bezel={14}
      strength={24}
    >
      <span aria-hidden="true" className="btn gap-1 px-4 uppercase">
        {locale}
        <ChevronDown className="h-4 w-4" />
      </span>
      <select
        value={locale}
        onChange={handleChange}
        aria-label={t.language}
        className="absolute inset-0 h-full w-full cursor-pointer rounded-full text-base opacity-0"
      >
        {Object.entries(LOCALES).map(([code, name]) => (
          <option key={code} value={code} lang={code}>
            {name}
          </option>
        ))}
      </select>
    </Glass>
  )
}
