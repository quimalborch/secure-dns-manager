"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

const VERTEX = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`

const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float time;
uniform float cover;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 6; i++) {
    v += a * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3;
    a *= 0.5;
  }
  return v;
}
float cloud(vec2 p) {
  vec2 drift = vec2(time * 0.012, 0.0);
  float warp = fbm(p * 1.3 + drift * 1.4 + 4.0);
  return fbm(p + drift + (warp - 0.5) * 0.55);
}
void main() {
  vec2 uv = gl_FragCoord.xy / size;
  vec2 p = vec2((uv.x - 0.5) * size.x / size.y, uv.y) * vec2(2.1, 3.0) + vec2(11.0, 2.0);

  vec3 sky = mix(vec3(0.71, 0.855, 0.945), vec3(0.86, 0.925, 0.965), smoothstep(0.1, 1.0, uv.y));
  float threshold = mix(0.40, 0.70, smoothstep(0.0, cover, uv.y));

  float d = cloud(p);
  float alpha = smoothstep(threshold, threshold + 0.13, d);
  float lit = clamp(0.62 + (d - cloud(p + vec2(0.10, 0.16))) * 3.6, 0.0, 1.0);
  vec3 body = mix(vec3(0.775, 0.845, 0.905), vec3(1.0, 0.985, 0.965), lit);

  gl_FragColor = vec4(mix(sky, body, alpha * 0.96), 1.0);
}`

interface SkyProps {
  /** Share of the height the cloud bank climbs, from 0 to 1. */
  cover?: number
  className?: string
}

/** Drifting daytime sky. Falls back to a plain gradient without WebGL. */
export function Sky({ cover = 0.8, className }: SkyProps) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas?.getContext("webgl", { antialias: false, powerPreference: "low-power" })
    if (!canvas || !gl) return

    const program = gl.createProgram()!
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      canvas.style.display = "none"
      return
    }
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, "a")
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const sizeAt = gl.getUniformLocation(program, "size")
    const timeAt = gl.getUniformLocation(program, "time")
    gl.uniform1f(gl.getUniformLocation(program, "cover"), cover)

    const still = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    let last = 0
    let visible = true

    const draw = (now: number) => {
      gl.uniform2f(sizeAt, canvas.width, canvas.height)
      gl.uniform1f(timeAt, still.matches ? 0 : now / 1000)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const loop = (now: number) => {
      frame = 0
      // Clouds are slow: 24 frames a second is plenty and spares the GPU.
      if (now - last > 40) {
        last = now
        draw(now)
      }
      play()
    }
    const play = () => {
      if (!frame && visible && !still.matches) frame = requestAnimationFrame(loop)
    }
    const resize = () => {
      const scale = Math.min(1, 1100 / canvas.clientWidth)
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale))
      gl.viewport(0, 0, canvas.width, canvas.height)
      draw(performance.now())
    }

    const sizes = new ResizeObserver(resize)
    sizes.observe(canvas)
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      play()
    })
    sight.observe(canvas)
    still.addEventListener("change", play)
    resize()
    play()

    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      sight.disconnect()
      still.removeEventListener("change", play)
    }
  }, [cover])

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 bg-linear-to-t from-[#b5daf1] to-[#dbecf6]", className)}
    >
      <canvas ref={ref} className="h-full w-full" />
    </div>
  )
}
