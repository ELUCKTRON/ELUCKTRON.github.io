import { watchOtherScene } from './sceneTurn.ts'
import type { ScanPlayerOptions } from './ScanPlayer.ts'

/** Where the pointer pulls the camera, -1..1 across the window. */
export interface Pull {
  x: number
  y: number
}

interface HeroEvents {
  onResize: () => void
  onScreen: (visible: boolean) => void
  /** Another WebGL scene came into view, or left. */
  onYield: (busy: boolean) => void
  onTheme: () => void
  /** Something else that needs a fresh frame: new labels, or the tab coming back. */
  onChange: () => void
  onRestore: () => void
}

/** Connects the browser's observers and events to the player. Returns the clean-up. */
export function watchHero(
  { canvas, host, text, photo, caption, labels, still }: ScanPlayerOptions,
  pull: Pull,
  { onResize, onScreen, onYield, onTheme, onChange, onRestore }: HeroEvents,
) {
  const events = new AbortController()
  const { signal } = events

  const resize = new ResizeObserver(onResize)
  for (const element of [host, text, photo, caption]) resize.observe(element)
  const visible = new IntersectionObserver(([entry]) => onScreen(entry.isIntersecting))
  visible.observe(host)
  // The theme is a class on <html>.
  const theme = new MutationObserver(onTheme)
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  const added = new MutationObserver(onChange)
  added.observe(labels, { childList: true })

  document.addEventListener('visibilitychange', onChange, { signal })
  canvas.addEventListener('webglcontextlost', (event) => event.preventDefault(), { signal })
  canvas.addEventListener('webglcontextrestored', onRestore, { signal })
  const stopYield = watchOtherScene(onYield)
  if (!still) {
    host.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType === 'touch') return
        pull.x = (event.clientX / window.innerWidth) * 2 - 1
        pull.y = (event.clientY / window.innerHeight) * 2 - 1
      },
      { signal, passive: true },
    )
    host.addEventListener(
      'pointerleave',
      () => {
        pull.x = pull.y = 0
      },
      { signal },
    )
  }

  return () => {
    events.abort()
    stopYield()
    for (const observer of [resize, visible, theme, added]) observer.disconnect()
  }
}
