"use client"

import { useEffect, useId, useRef, useState } from "react"
import { cn } from "@/lib/utils"

interface GlassProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Width in px of the curved rim that bends the light. */
  bezel?: number
  /** How far, in px, the rim pulls the backdrop. */
  strength?: number
  /** Backdrop blur in px. Keep it low where the refraction should be crisp. */
  blur?: number
}

interface Lens {
  map: string
  width: number
  height: number
}

/** Only Chromium runs SVG filters inside backdrop-filter. */
const canRefract = () => "userAgentData" in navigator

/** Displacement map of a rounded slab: red moves x, green moves y, 128 is still. */
function drawMap(width: number, height: number, radius: number, bezel: number) {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) return null

  const image = ctx.createImageData(width, height)
  const r = Math.min(radius, width / 2, height / 2)

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + 0.5 - width / 2
      const py = y + 0.5 - height / 2
      const qx = Math.abs(px) - (width / 2 - r)
      const qy = Math.abs(py) - (height / 2 - r)
      const outX = Math.max(qx, 0)
      const outY = Math.max(qy, 0)
      const corner = Math.hypot(outX, outY)
      const depth = r - corner - Math.min(Math.max(qx, qy), 0)

      let nx = 0
      let ny = 0
      if (corner > 0) {
        nx = (outX / corner) * Math.sign(px)
        ny = (outY / corner) * Math.sign(py)
      } else if (qx > qy) {
        nx = Math.sign(px)
      } else {
        ny = Math.sign(py)
      }

      const bend = Math.pow(1 - Math.min(Math.max(depth / bezel, 0), 1), 2)
      const i = (y * width + x) * 4
      image.data[i] = 128 - nx * bend * 127
      image.data[i + 1] = 128 - ny * bend * 127
      image.data[i + 2] = 128
      image.data[i + 3] = 255
    }
  }

  ctx.putImageData(image, 0, 0)
  return canvas.toDataURL()
}

export function Glass({
  bezel = 22,
  strength = 46,
  blur = 1.5,
  className,
  children,
  ...props
}: GlassProps) {
  const id = `lens-${useId().replace(/:/g, "")}`
  const ref = useRef<HTMLDivElement>(null)
  const [lens, setLens] = useState<Lens | null>(null)

  useEffect(() => {
    const element = ref.current
    if (!element || !canRefract()) return

    let timer: ReturnType<typeof setTimeout>
    const measure = () => {
      const width = element.offsetWidth
      const height = element.offsetHeight
      if (!width || !height) return
      const map = drawMap(width, height, parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0, bezel)
      if (map) setLens({ map, width, height })
    }
    const observer = new ResizeObserver(() => {
      clearTimeout(timer)
      timer = setTimeout(measure, 80)
    })
    measure()
    observer.observe(element)

    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [bezel])

  return (
    <div ref={ref} className={cn("glass", className)} {...props}>
      {lens && (
        <svg aria-hidden="true" width="0" height="0" className="absolute">
          <filter
            id={id}
            filterUnits="userSpaceOnUse"
            primitiveUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={lens.width}
            height={lens.height}
            colorInterpolationFilters="sRGB"
          >
            <feImage href={lens.map} x="0" y="0" width={lens.width} height={lens.height} result="map" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={strength}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
      )}
      <div
        aria-hidden="true"
        className="glass-pane"
        style={lens ? ({ "--lens": `blur(${blur}px) url(#${id})` } as React.CSSProperties) : undefined}
      />
      {children}
    </div>
  )
}
