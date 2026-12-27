import Link from "next/link"
import { LanguageSwitcher } from "@/components/language-switcher"

/** A name pointing at an address: two dots, one line. */
export function SiteHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className="relative flex items-center justify-between gap-4 px-5 pt-5 sm:px-10 sm:pt-8">
      <Link href="/" className="flex items-center gap-2.5 rounded-full">
        <svg aria-hidden="true" viewBox="0 0 32 20" className="h-5 w-8 text-primary">
          <path d="M8 13 24 7" stroke="currentColor" strokeWidth="2" />
          <circle cx="7" cy="13.5" r="5" fill="currentColor" />
          <circle cx="25" cy="6.5" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        <span className="font-display text-xl tracking-[-0.03em] max-sm:text-lg max-sm:leading-[1.05] sm:text-2xl">Secure DNS Manager</span>
      </Link>
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <LanguageSwitcher />
        {children}
      </div>
    </header>
  )
}
