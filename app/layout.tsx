import type { Metadata, Viewport } from "next"
import { Instrument_Sans, Newsreader } from "next/font/google"
import { headers } from "next/headers"
import "./globals.css"
import { I18nProvider } from "@/components/i18n-provider"
import { Toaster } from "@/components/ui/toaster"
import { getDictionary, getLocale } from "@/lib/i18n/server"

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument" })
const display = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--font-newsreader", adjustFontFallback: false })

const NAME = "Secure DNS Manager"

/** The address this copy is served from, so self-hosted sites link to themselves. */
async function getOrigin() {
  const list = await headers()
  const first = (name: string) => list.get(name)?.split(",")[0].trim()
  const host = first("x-forwarded-host") ?? first("host") ?? "localhost:3000"
  return `${first("x-forwarded-proto") ?? "http"}://${host}`
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary()
  const title = `${NAME}: ${t.home.title}`
  const { description } = t.metadata

  // The preview image comes from ./opengraph-image.png.
  return {
    metadataBase: await getOrigin(),
    title: NAME,
    description,
    openGraph: { type: "website", siteName: NAME, title, description, url: "./" },
    twitter: { card: "summary_large_image", title, description },
  }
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
  const dictionary = await getDictionary()

  return (
    <html lang={locale} className={`${sans.variable} ${display.variable}`}>
      <body>
        <I18nProvider locale={locale} dictionary={dictionary}>
          {children}
          <Toaster />
        </I18nProvider>
      </body>
    </html>
  )
}
