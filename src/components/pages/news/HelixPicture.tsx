import { useEffect, useState } from 'react'
import { useThemeMode } from '@/providers/themeContext'
import { readColors } from './helixColors'
import { HelixScene, type HelixEvent } from './helixScene'

/** The angle the helix is drawn at, in radians. */
const PHASE = 0.6

interface HelixPictureProps {
  /** Size along the helix, in CSS pixels. */
  length: number
  /** Size across the helix, in CSS pixels. */
  thickness: number
  /** Pass a new array when the size changes: a picture is only shown with the array it was drawn from. */
  events: HelixEvent[]
  className?: string
}

/**
 * Phones: the helix as a still picture. With a canvas this tall, a quick swipe on an iPhone showed
 * an empty page. The likely cause (not proven on a device): the canvas and the text over it each get
 * a layer of their own, too much to paint in time. A picture is painted with the page and its text.
 */
export default function HelixPicture({ length, thickness, events, className }: HelixPictureProps) {
  const [picture, setPicture] = useState<{ url: string; events: HelixEvent[] }>()
  const { mode } = useThemeMode()

  useEffect(() => {
    if (length <= 0) return
    let current = true
    let url: string | undefined

    const draw = async () => {
      await document.fonts.load("12px 'Martian Mono Variable'").catch(() => undefined)
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!current || !ctx) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(thickness * dpr)
      canvas.height = Math.round(length * dpr)
      ctx.scale(dpr, dpr)
      const scene = new HelixScene(ctx, readColors())
      scene.setEvents(events, thickness, length)
      scene.draw(PHASE, 0, length)
      canvas.toBlob((blob) => {
        if (!current || !blob) return
        url = URL.createObjectURL(blob)
        setPicture({ url, events })
      })
    }

    // ThemeProvider puts the theme class on <html> in its own effect, which runs after this one:
    // read the colours on the next frame.
    const frame = requestAnimationFrame(() => void draw())
    return () => {
      current = false
      cancelAnimationFrame(frame)
      if (url) URL.revokeObjectURL(url)
    }
  }, [events, thickness, length, mode])

  // A picture of another list does not fit beside this one, and its URL is already revoked.
  if (picture?.events !== events) return null

  return (
    <img
      src={picture.url}
      alt=""
      aria-hidden="true"
      decoding="sync"
      draggable={false}
      className={className}
      style={{ width: thickness, height: length, maxWidth: 'none' }}
    />
  )
}
