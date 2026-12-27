import type { Metadata, Viewport } from "next"
import { Instrument_Sans, Newsreader } from "next/font/google"
import "./globals.css"
import { Toaster } from "@/components/ui/toaster"

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument" })
const display = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--font-newsreader", adjustFontFallback: false })

export const metadata: Metadata = {
  title: "Secure DNS Manager",
  description: "Create anondns.net names, point them at any IPv4 address and store them encrypted.",
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`}>
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  )
}
