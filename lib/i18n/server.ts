import "server-only"
import { cookies, headers } from "next/headers"
import { isLocale, LOCALE_COOKIE, matchLocale, type Locale } from "./config"
import { dictionaries } from "./dictionaries"

/** The language the person picked, or else the one their browser asks for. */
export async function getLocale(): Promise<Locale> {
  const picked = (await cookies()).get(LOCALE_COOKIE)?.value
  return isLocale(picked) ? picked : matchLocale((await headers()).get("accept-language"))
}

export const getDictionary = async () => dictionaries[await getLocale()]
