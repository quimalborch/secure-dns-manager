"use client"

import { useRouter } from "next/navigation"
import * as Menu from "@radix-ui/react-dropdown-menu"
import { Check, ChevronDown } from "lucide-react"
import { Flag } from "@/components/flag"
import { Glass } from "@/components/glass"
import { useDictionary, useLocale } from "@/components/i18n-provider"
import { LOCALE_COOKIE, LOCALE_SECONDS, LOCALES, type Locale } from "@/lib/i18n/config"

const LANGUAGES = Object.entries(LOCALES) as [Locale, string][]

/** Shows the flag and, where it fits, the short code; the menu lists the full names. */
export function LanguageSwitcher() {
  const locale = useLocale()
  const t = useDictionary()
  const router = useRouter()

  const handleChange = (code: string) => {
    document.cookie = `${LOCALE_COOKIE}=${code}; path=/; max-age=${LOCALE_SECONDS}; samesite=lax`
    router.refresh()
  }

  return (
    <Menu.Root modal={false}>
      <Glass className="rounded-full" bezel={14} strength={24}>
        <Menu.Trigger aria-label={`${t.language}: ${LOCALES[locale]}`} className="btn group gap-1.5 px-4 uppercase max-sm:px-3">
          <Flag locale={locale} />
          <span className="max-sm:hidden">{locale}</span>
          <ChevronDown className="h-4 w-4 transition-transform duration-200 group-data-[state=open]:rotate-180" />
        </Menu.Trigger>
      </Glass>
      <Menu.Portal>
        {/* No fade on the way in: opacity would switch off the glass blur until it ended. */}
        <Menu.Content
          align="end"
          sideOffset={10}
          collisionPadding={12}
          className="z-50 origin-(--radix-dropdown-menu-content-transform-origin) outline-hidden duration-150 data-[state=open]:animate-in data-[state=open]:zoom-in-90 data-[state=open]:slide-in-from-top-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
        >
          <Glass className="glass-solid min-w-52 rounded-[1.625rem]" bezel={14} strength={24} blur={8}>
            <Menu.RadioGroup
              value={locale}
              onValueChange={handleChange}
              className="max-h-(--radix-dropdown-menu-content-available-height) overflow-y-auto overscroll-contain rounded-[inherit] p-1.5 sm:grid sm:grid-flow-col sm:grid-rows-12"
            >
              {LANGUAGES.map(([code, name]) => (
                <Menu.RadioItem
                  key={code}
                  value={code}
                  lang={code}
                  className="flex h-11 cursor-pointer select-none items-center gap-3 rounded-full px-4 text-[0.9375rem] font-medium outline-hidden data-highlighted:bg-primary/10"
                >
                  <Flag locale={code} />
                  {name}
                  <Menu.ItemIndicator className="ml-auto pl-3">
                    <Check className="h-4 w-4 text-primary" />
                  </Menu.ItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Glass>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}
