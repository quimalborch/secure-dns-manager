import "server-only"
import type { Locale } from "./config"
import { ca } from "./ca"
import { cs } from "./cs"
import { da } from "./da"
import { de } from "./de"
import { el } from "./el"
import { en, type Dictionary } from "./en"
import { es } from "./es"
import { eu } from "./eu"
import { fi } from "./fi"
import { fr } from "./fr"
import { gl } from "./gl"
import { it } from "./it"
import { ja } from "./ja"
import { ko } from "./ko"
import { nb } from "./nb"
import { nl } from "./nl"
import { pl } from "./pl"
import { pt } from "./pt"
import { ro } from "./ro"
import { ru } from "./ru"
import { sv } from "./sv"
import { tr } from "./tr"
import { uk } from "./uk"
import { zh } from "./zh"

export const dictionaries: Record<Locale, Dictionary> = {
  ca,
  cs,
  da,
  de,
  el,
  en,
  es,
  eu,
  fi,
  fr,
  gl,
  it,
  ja,
  ko,
  nb,
  nl,
  pl,
  pt,
  ro,
  ru,
  sv,
  tr,
  uk,
  zh,
}
