import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/useMediaQuery'
import { useThemeMode } from '@/providers/themeContext'
import { drawHelix, type HelixColors, type HelixEvent } from './helixRenderer'
import { KIND_META, KIND_ORDER } from './kinds'

interface HelixCanvasProps {
  orientation: 'horizontal' | 'vertical'
  /** Size along the helix, in CSS pixels. */
  length: number
  /** Size across the helix, in CSS pixels. */
  thickness: number
  events: HelixEvent[]
  className?: string
}

/** Radians per millisecond: one full turn takes about 20 seconds. */
const SPEED = (2 * Math.PI) / 20000

function readColors(): HelixColors {
  const style = getComputedStyle(document.documentElement)
  const value = (token: string) => style.getPropertyValue(token).trim()
  return {
    strandA: value('--primary'),
    strandB: value('--muted-foreground'),
    rung: value('--foreground'),
    kinds: Object.fromEntries(
      KIND_ORDER.map((kind) => [kind, value(KIND_META[kind].token)]),
    ) as HelixColors['kinds'],
  }
}

/**
 * Decorative canvas: the turning double helix. Event markers and all text live in the DOM
 * on top of it, so the canvas itself is hidden from assistive technology.
 */
export default function HelixCanvas({
  orientation,
  length,
  thickness,
  events,
  className,
}: HelixCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const eventsRef = useRef(events)
  const drawRef = useRef<() => void>(undefined)
  const reducedMotion = useReducedMotion()
  const { mode } = useThemeMode()

  // New selection: the animation picks it up next frame; a still helix redraws now.
  useEffect(() => {
    eventsRef.current = events
    drawRef.current?.()
  }, [events])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || length <= 0) return

    const horizontal = orientation === 'horizontal'
    const width = horizontal ? length : thickness
    const height = horizontal ? thickness : length
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    let colors = readColors()

    let phase = 0.6
    let frame = 0
    let last = performance.now()
    let visible = true

    const draw = () =>
      drawHelix(ctx, {
        width,
        height,
        dpr,
        orientation,
        phase,
        events: eventsRef.current,
        colors,
      })

    const tick = (now: number) => {
      phase += (now - last) * SPEED
      last = now
      draw()
      frame = requestAnimationFrame(tick)
    }

    const start = () => {
      if (reducedMotion || frame) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }

    // Only animate while on screen.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else stop()
    })
    observer.observe(canvas)

    draw()
    drawRef.current = draw
    if (visible) start()

    // The theme class on <html> is applied by ThemeProvider's effect, which runs after this one:
    // read the colours again on the next frame.
    const recolor = requestAnimationFrame(() => {
      colors = readColors()
      draw()
    })

    return () => {
      stop()
      cancelAnimationFrame(recolor)
      observer.disconnect()
      drawRef.current = undefined
    }
  }, [orientation, length, thickness, reducedMotion, mode])

  const horizontal = orientation === 'horizontal'
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        width: horizontal ? length : thickness,
        height: horizontal ? thickness : length,
      }}
    />
  )
}
