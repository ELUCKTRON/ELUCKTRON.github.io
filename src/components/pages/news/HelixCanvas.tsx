import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { useReducedMotion } from '@/hooks/useMediaQuery'
import { useThemeMode } from '@/providers/themeContext'
import { HelixAnimator } from './helixAnimator'
import type { HelixEvent } from './helixScene'

export interface HelixHandle {
  /** Lights up one event (or none) without rendering React. */
  setActive(id?: string): void
}

interface HelixCanvasProps {
  /** Size along the helix, in CSS pixels. */
  length: number
  /** Size across the helix, in CSS pixels. */
  thickness: number
  events: HelixEvent[]
  /** Phones: stand still while the page scrolls, turn calmly at rest. */
  pauseOnScroll?: boolean
  className?: string
  ref?: Ref<HelixHandle>
}

/**
 * Decorative canvas: the turning double helix. Event markers and all text live in the DOM
 * on top of it, so the canvas itself is hidden from assistive technology.
 */
export default function HelixCanvas({
  length,
  thickness,
  events,
  pauseOnScroll = false,
  className,
  ref,
}: HelixCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animatorRef = useRef<HelixAnimator>(undefined)
  const reducedMotion = useReducedMotion()
  const { mode } = useThemeMode()

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const animator = new HelixAnimator(canvas, ctx)
    animatorRef.current = animator
    return () => {
      animator.dispose()
      animatorRef.current = undefined
    }
  }, [])

  useEffect(() => animatorRef.current?.setReducedMotion(reducedMotion), [reducedMotion])

  useEffect(() => animatorRef.current?.setPauseOnScroll(pauseOnScroll), [pauseOnScroll])

  useEffect(() => {
    if (length > 0) animatorRef.current?.update(events, thickness, length)
  }, [events, thickness, length])

  // ThemeProvider puts the theme class on <html> in its own effect, which runs after this one:
  // read the colours on the next frame.
  useEffect(() => {
    const frame = requestAnimationFrame(() => animatorRef.current?.recolor())
    return () => cancelAnimationFrame(frame)
  }, [mode])

  useImperativeHandle(ref, () => ({ setActive: (id) => animatorRef.current?.setActive(id) }), [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{ width: thickness, height: length }}
    />
  )
}
