import type { CountryShape } from './countryIndex'
import type { GlobeView } from './GlobeView'
import { rimPresence } from './lens'
import { frameSize, placeTip, type TipAnchor } from './overlayLayout'

/** Badges closer than this overlap: the later one hides. */
const BADGE_GAP = 15
/** Half height of the pointer: the tooltip stays clear of it. */
const POINTER = 10

export interface OverlayState {
  /** Country with the detection frame around it. */
  pinned?: CountryShape
  hovered?: CountryShape
  pointer: { x: number; y: number } | null
}

/**
 * Moves HTML that React renders over the globe: `data-badge="ITA"`, `data-reticle`,
 * `data-tooltip` and `data-rim`. Only transforms and opacity change, and React is never involved.
 */
export class OverlayTracker {
  private readonly root: HTMLElement
  private readonly view: GlobeView
  private readonly find: (code: string) => CountryShape | undefined
  private badges: { element: HTMLElement; shape: CountryShape }[] = []
  private reticle: HTMLElement | null = null
  private tooltip: HTMLElement | null = null
  private rim: HTMLElement | null = null
  private tipSize = { width: 0, height: 0 }
  private readonly tipObserver: ResizeObserver

  constructor(
    root: HTMLElement,
    view: GlobeView,
    find: (code: string) => CountryShape | undefined,
    onChange: () => void,
  ) {
    this.root = root
    this.view = view
    this.find = find
    this.tipObserver = new ResizeObserver(([entry]) => {
      const [box] = entry.borderBoxSize
      this.tipSize = { width: box.inlineSize, height: box.blockSize }
      onChange()
    })
  }

  /** Looks the elements up again; call after React changed them. */
  refresh() {
    this.badges = [...this.root.querySelectorAll<HTMLElement>('[data-badge]')].flatMap(
      (element) => {
        const shape = this.find(element.dataset.badge ?? '')
        return shape ? [{ element, shape }] : []
      },
    )
    this.reticle = this.root.querySelector<HTMLElement>('[data-reticle]')
    this.rim = this.root.querySelector<HTMLElement>('[data-rim]')
    const tooltip = this.root.querySelector<HTMLElement>('[data-tooltip]')
    if (tooltip === this.tooltip) return
    this.tipObserver.disconnect()
    this.tooltip = tooltip
    if (tooltip) this.tipObserver.observe(tooltip)
  }

  update({ pinned, hovered, pointer }: OverlayState, altitude: (id: number) => number) {
    if (this.rim) this.rim.style.opacity = `${rimPresence(this.view.pose.distance)}`
    this.placeBadges(altitude)
    const frame = this.placeFrame(pinned)
    // Over the framed country the tooltip stays at the frame, so it never covers it.
    const free = hovered && hovered !== pinned ? pointer : null
    this.placeTooltip(free ? { ...free, clear: POINTER } : frame)
  }

  dispose() {
    this.tipObserver.disconnect()
    this.badges = []
    this.reticle = this.tooltip = this.rim = null
  }

  private placeBadges(altitude: (id: number) => number) {
    const taken: { x: number; y: number }[] = []
    for (const { element, shape } of this.badges) {
      const { x, y, presence } = this.view.project(shape.centre, 1.01 + altitude(shape.id))
      const free = taken.every((other) => Math.hypot(other.x - x, other.y - y) > BADGE_GAP)
      if (presence > 0 && free) taken.push({ x, y })
      element.style.opacity = free ? `${presence}` : '0'
      element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
    }
  }

  /** Returns the frame as something for the tooltip to point at, or null while it is out of view. */
  private placeFrame(shape: CountryShape | undefined): TipAnchor | null {
    if (!this.reticle) return null
    const { style } = this.reticle
    const point = shape && this.view.project(shape.centre, 1.02)
    style.opacity = `${point?.presence ?? 0}`
    if (!shape || !point || point.presence === 0) return null
    const reach = Math.sin((Math.min(shape.radius, 60) * Math.PI) / 180) * 2.2
    const size = frameSize((reach * this.view.focal) / (this.view.pose.distance - 1), this.view)
    const { x, y } = point
    style.width = style.height = `${size}px`
    style.transform = `translate(${x - size / 2}px, ${y - size / 2}px)`
    return { x, y, clear: size / 2 }
  }

  private placeTooltip(anchor: TipAnchor | null) {
    if (!this.tooltip) return
    const { style } = this.tooltip
    style.visibility = anchor ? 'visible' : 'hidden'
    if (!anchor) return
    const { left, top } = placeTip(this.tipSize, anchor, this.view)
    style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`
  }
}
