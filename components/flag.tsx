import type { Locale } from "@/lib/i18n/config"

/* Drawn here because Windows has no flag emoji. Simplified to read at 24 px, on a 30 x 20 canvas. */

const rows = (...colors: string[]) =>
  colors.map((color, i) => (
    <rect key={i} y={(20 / colors.length) * i} width="30" height={20 / colors.length + 0.1} fill={color} />
  ))

const columns = (...colors: string[]) =>
  colors.map((color, i) => (
    <rect key={i} x={(30 / colors.length) * i} width={30 / colors.length + 0.1} height="20" fill={color} />
  ))

const nordic = (field: string, cross: string, inner?: string) => (
  <>
    <rect width="30" height="20" fill={field} />
    <path d="M11 0v20M0 10h30" stroke={cross} strokeWidth={inner ? 5 : 4} />
    {inner && <path d="M11 0v20M0 10h30" stroke={inner} strokeWidth="2.4" />}
  </>
)

const star = (x: number, y: number, size: number, turn = 0) => (
  <path
    transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}
    d="M0-1 .225-.309H.951L.363.118.588.809 0 .382-.588.809-.363.118-.951-.309H-.225Z"
  />
)

/** Three bars of a Korean trigram, from the outside in. */
const trigram = (x: number, y: number, turn: number, broken: boolean[]) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    {broken.map((isBroken, i) => (
      <path key={i} d={`M-2.3 ${(i - 1) * 1.3}h4.6`} strokeDasharray={isBroken ? "2 .6" : undefined} />
    ))}
  </g>
)

const FLAGS: Record<Locale, React.ReactNode> = {
  ca: rows("#fcdd09", "#da121a", "#fcdd09", "#da121a", "#fcdd09", "#da121a", "#fcdd09", "#da121a", "#fcdd09"),
  cs: (
    <>
      {rows("#fff", "#d7141a")}
      <path d="M0 0 15 10 0 20Z" fill="#11457e" />
    </>
  ),
  da: nordic("#c8102e", "#fff"),
  de: rows("#000", "#d00", "#ffce00"),
  en: (
    <>
      <rect width="30" height="20" fill="#012169" />
      <path d="M0 0 30 20M30 0 0 20" stroke="#fff" strokeWidth="4" />
      <path d="M0 0 30 20M30 0 0 20" stroke="#c8102e" strokeWidth="1.5" />
      <path d="M15 0v20M0 10h30" stroke="#fff" strokeWidth="6.6" />
      <path d="M15 0v20M0 10h30" stroke="#c8102e" strokeWidth="4" />
    </>
  ),
  es: (
    <>
      {rows("#aa151b", "#f1bf00", "#f1bf00", "#aa151b")}
      <path d="M7.5 7.5h4V11a2 2 0 0 1-4 0Z" fill="#aa151b" />
      <path d="M8 6h3v1H8Z" fill="#aa151b" />
    </>
  ),
  eu: (
    <>
      <rect width="30" height="20" fill="#d52b1e" />
      <path d="M0 0 30 20M30 0 0 20" stroke="#009b48" strokeWidth="3" />
      <path d="M15 0v20M0 10h30" stroke="#fff" strokeWidth="3" />
    </>
  ),
  fr: columns("#0055a4", "#fff", "#ef4135"),
  gl: (
    <>
      <rect width="30" height="20" fill="#fff" />
      <path d="M0 0 30 20" stroke="#0099d8" strokeWidth="4.5" />
    </>
  ),
  it: columns("#009246", "#fff", "#ce2b37"),
  nl: rows("#ae1c28", "#fff", "#21468b"),
  nb: nordic("#ba0c2f", "#fff", "#00205b"),
  pl: rows("#fff", "#dc143c"),
  pt: (
    <>
      <rect width="30" height="20" fill="#da291c" />
      <rect width="12" height="20" fill="#046a38" />
      <circle cx="12" cy="10" r="4.6" fill="#ffe900" />
      <path d="M9.6 7.4h4.8v3.2a2.4 2.4 0 0 1-4.8 0Z" fill="#da291c" />
      <path d="M10.8 8.6h2.4v2a1.2 1.2 0 0 1-2.4 0Z" fill="#fff" />
    </>
  ),
  ro: columns("#002b7f", "#fcd116", "#ce1126"),
  fi: nordic("#fff", "#002f6c"),
  sv: nordic("#006aa7", "#fecc02"),
  tr: (
    <>
      <rect width="30" height="20" fill="#e30a17" />
      <circle cx="11" cy="10" r="5" fill="#fff" />
      <circle cx="12.3" cy="10" r="4" fill="#e30a17" />
      <g fill="#fff">{star(17.6, 10, 2.5, -90)}</g>
    </>
  ),
  el: (
    <>
      {rows("#0d5eaf", "#fff", "#0d5eaf", "#fff", "#0d5eaf", "#fff", "#0d5eaf", "#fff", "#0d5eaf")}
      <rect width="11.1" height="11.1" fill="#0d5eaf" />
      <path d="M5.55 0v11.1M0 5.55h11.1" stroke="#fff" strokeWidth="2.2" />
    </>
  ),
  ru: rows("#fff", "#0039a6", "#d52b1e"),
  uk: rows("#0057b7", "#ffd700"),
  zh: (
    <>
      <rect width="30" height="20" fill="#ee1c25" />
      <g fill="#ff0">
        {star(5, 5, 3)}
        {star(10, 2, 1, 23)}
        {star(12, 4, 1, 46)}
        {star(12, 7, 1)}
        {star(10, 9, 1, 23)}
      </g>
    </>
  ),
  ja: (
    <>
      <rect width="30" height="20" fill="#fff" />
      <circle cx="15" cy="10" r="6" fill="#bc002d" />
    </>
  ),
  ko: (
    <>
      <rect width="30" height="20" fill="#fff" />
      <g transform="rotate(33.7 15 10)">
        <circle cx="15" cy="10" r="5" fill="#0047a0" />
        <path d="M10 10a5 5 0 0 1 10 0Z" fill="#cd2e3a" />
        <circle cx="12.5" cy="10" r="2.5" fill="#cd2e3a" />
        <circle cx="17.5" cy="10" r="2.5" fill="#0047a0" />
      </g>
      <g stroke="#000" strokeWidth=".9">
        {trigram(6.3, 4.2, -56.3, [false, false, false])}
        {trigram(23.7, 4.2, 56.3, [true, false, true])}
        {trigram(6.3, 15.8, 56.3, [false, true, false])}
        {trigram(23.7, 15.8, -56.3, [true, true, true])}
      </g>
    </>
  ),
}

/** Decorative: always goes next to the language's name or an accessible label. */
export function Flag({ locale }: { locale: Locale }) {
  return (
    <span aria-hidden="true" className="block h-4 w-6 shrink-0 overflow-hidden rounded-[3px] shadow-[0_0_0_1px_rgb(12_60_80/0.18)]">
      <svg viewBox="0 0 30 20" className="h-full w-full">
        {FLAGS[locale]}
      </svg>
    </span>
  )
}
