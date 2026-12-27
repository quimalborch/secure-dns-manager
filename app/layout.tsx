import type { Metadata, Viewport } from "next"
import { Instrument_Sans, Newsreader } from "next/font/google"
import "./globals.css"
import { I18nProvider } from "@/components/i18n-provider"
import { Toaster } from "@/components/ui/toaster"
import { getDictionary, getLocale } from "@/lib/i18n/server"

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument" })
const display = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--font-newsreader", adjustFontFallback: false })

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary()
  return { title: "Secure DNS Manager", description: t.metadata.description }
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const locale = await getLocale()

  return (
    <html lang={locale} className={`${sans.variable} ${display.variable}`}>
      <body>
        <I18nProvider locale={locale}>
          {children}
          <Toaster />
        </I18nProvider>
      </body>
    </html>
  )
}
