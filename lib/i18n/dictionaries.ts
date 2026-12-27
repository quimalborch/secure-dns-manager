import type { Locale } from "./config"
import { en, type Dictionary } from "./en"
import { es } from "./es"

export const dictionaries: Record<Locale, Dictionary> = { en, es }
