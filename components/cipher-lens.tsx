"use client"

import { useEffect, useRef } from "react"
import { Glass } from "@/components/glass"

/** Sample records with stored in the format of lib/vault.ts, truncated by the layout. */
const ROWS = [
  ["home-server", "203.0.113.42", "v2:42fdfee52f47b63f96278492:100216034f853c4c15dc2e7b094c71eb:a20271559ab58c50f67af8", "v2:1732f3c9dd97f5f8a19b200b:b54daa3eddc22b7f952a8b40bcb5ec1f:f775830c63439277b85a5c0f"],
  ["photos", "198.51.100.7", "v2:03e91b10f14d2f2a81d4aeeb:a0bfb8670ee85bdd66d1d98528b9c2f2:bb6b210093f2", "v2:02c489ffae979a01c6414ba6:81acfc2bddba3755a0937247c8f77b37:33be1bfbe0cac5b9d669bab8"],
  ["game-night", "192.0.2.118", "v2:253e3bbdcb90e36a5275153b:22cde0232d98f1aceaa58b8653e55fc5:7d599992468e456efc14", "v2:64fdb2a462b6e233c706faf0:05434caf82e6a24f6b6a9841735cf9e7:d8c7fbe08873512577387f"],
  ["workshop", "203.0.113.9", "v2:1261d47fbd9094b831ee6c95:e9a807a51568c202a0143f395017b4ec:2ee6a1bdec1bf669", "v2:a8cd9eae45bf589ed6f3372f:c21e99643f2ac50517e76ddd0b604ffc:200104c67ec587d445f7e4"],
  ["backup-box", "198.51.100.64", "v2:7673eaab3d862a0dc1163f4e:453add3d6704d8cc77e85835f571e688:ce990b7f20971816da42", "v2:0cf8636f3cf2a9c86593371e:37593520b85c6012dae4c19dc426310f:d1ff7550dbc3e8cb214d90e903"],
]

/** Where the lens settles, framing two whole names. */
const REST = { x: 0.25, y: 0.59 }

const ROW = "grid flex-1 grid-cols-1 items-center gap-x-10 overflow-hidden px-9 sm:grid-cols-2 sm:px-12"

export function CipherLens() {
  const stage = useRef<HTMLDivElement>(null)
  const plain = useRef<HTMLDivElement>(null)
  const lens = useRef<HTMLDivElement>(null)
  const nudge = useRef<(dx: number, dy: number) => void>(() => {})

  useEffect(() => {
    const el = stage.current
    const text = plain.current
    const glass = lens.current
    if (!el || !text || !glass) return

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    // Position of the lens centre, as a share of the stage.
    const at = { x: still ? REST.x : 0.95, y: REST.y }
    const to = { ...at }
    let frame = 0

    const place = () => {
      const { clientWidth: W, clientHeight: H } = el
      const { offsetWidth: w, offsetHeight: h } = glass
      const x = Math.min(Math.max(at.x * W - w / 2, 8), W - w - 8)
      const y = Math.min(Math.max(at.y * H - h / 2, 8), H - h - 8)
      glass.style.transform = `translate(${x}px, ${y}px)`
      text.style.clipPath = `inset(${y}px ${W - x - w}px ${H - y - h}px ${x}px round ${getComputedStyle(glass.firstElementChild!).borderTopLeftRadius})`
    }
    const step = () => {
      const ease = still ? 1 : 0.14
      at.x += (to.x - at.x) * ease
      at.y += (to.y - at.y) * ease
      place()
      frame = Math.abs(to.x - at.x) + Math.abs(to.y - at.y) > 0.0005 ? requestAnimationFrame(step) : 0
    }
    const go = (x: number, y: number) => {
      to.x = Math.min(Math.max(x, 0), 1)
      to.y = Math.min(Math.max(y, 0), 1)
      if (!frame) frame = requestAnimationFrame(step)
    }
    const follow = (e: PointerEvent) => {
      const box = el.getBoundingClientRect()
      go((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height)
    }

    nudge.current = (dx, dy) => go(to.x + dx, to.y + dy)
    place()

    const sizes = new ResizeObserver(place)
    sizes.observe(el)
    // One pass across the ciphertext the first time it is seen.
    const sight = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        go(REST.x, REST.y)
        sight.disconnect()
      },
      { threshold: 0.6 },
    )
    sight.observe(el)
    el.addEventListener("pointermove", follow)
    el.addEventListener("pointerdown", follow)

    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      sight.disconnect()
      el.removeEventListener("pointermove", follow)
      el.removeEventListener("pointerdown", follow)
    }
  }, [])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const move = { ArrowLeft: [-0.08, 0], ArrowRight: [0.08, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2] }[e.key]
    if (!move) return
    e.preventDefault()
    nudge.current(move[0], move[1])
  }

  return (
    <div
      ref={stage}
      role="group"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Five sample records shown as encrypted text. A lens reveals the readable name and address underneath. Move it with the arrow keys."
      className="relative h-100 cursor-none touch-pan-y select-none overflow-hidden rounded-[2.5rem] bg-[#d9eaf4] sm:h-112 sm:rounded-[3.5rem]"
    >
      <div aria-hidden="true" className="absolute inset-0 flex flex-col py-4 text-xl text-[#3f6a80] sm:text-[1.75rem]">
        {ROWS.map(([name, , cipherName, cipherAddress]) => (
          <div key={name} className={ROW}>
            <span className="truncate text-clip">{cipherName}</span>
            <span className="truncate text-clip max-sm:hidden">{cipherAddress}</span>
          </div>
        ))}
      </div>
      <div
        ref={plain}
        aria-hidden="true"
        className="absolute inset-0 flex flex-col bg-white py-4 font-display text-2xl tracking-[-0.04em] [clip-path:inset(50%)] sm:text-[2.5rem]"
      >
        {ROWS.map(([name, address]) => (
          <div key={name} className={ROW}>
            <span className="whitespace-nowrap leading-none">
              {name}
              <span className="text-foreground/60">.anondns.net</span>
            </span>
            <span className="whitespace-nowrap leading-none tabular-nums max-sm:hidden">{address}</span>
          </div>
        ))}
      </div>
      <div ref={lens} aria-hidden="true" className="absolute left-0 top-0">
        <Glass
          bezel={28}
          strength={22}
          blur={0}
          className="glass-clear h-36 w-[min(19rem,80vw)] rounded-[3.25rem] sm:h-48 sm:w-136 sm:rounded-[4.5rem]"
        />
      </div>
    </div>
  )
}
