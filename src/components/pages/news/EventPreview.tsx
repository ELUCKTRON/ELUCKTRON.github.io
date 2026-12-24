import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type Ref,
} from 'react'
import EventMeta from './EventMeta'
import EventPicture from './EventPicture'
import type { Focus } from './GeneRow'
import KindMarker from './KindMarker'
import { KIND_META } from './kinds'

/** Short wait before a card opens, so passing over events does not flash cards. */
const OPEN_DELAY = 80
/** Space kept free for the site header and the window edge. */
const TOP_EDGE = 84
const BOTTOM_EDGE = 16

export interface PreviewHandle {
  show(focus: Focus): void
  hide(): void
}

/**
 * Glass card with a preview of the event in focus, on the empty side of the helix. It keeps its own
 * state, so opening it renders nothing else, and it scrolls with the page because it sits inside
 * the genome. Decorative for assistive technology: each row carries the same text.
 */
export default function EventPreview({ ref }: { ref: Ref<PreviewHandle> }) {
  const [preview, setPreview] = useState<Focus>()
  /** The event whose picture has arrived. */
  const [pictured, setPictured] = useState<string>()
  const cardRef = useRef<HTMLDivElement>(null)
  const timer = useRef(0)

  useImperativeHandle(
    ref,
    () => ({
      show(focus) {
        clearTimeout(timer.current)
        // A card that only repeats its row would cover the neighbours for nothing.
        if (!focus.rest && !focus.event.image) return setPreview(undefined)
        timer.current = window.setTimeout(() => setPreview(focus), OPEN_DELAY)
      },
      hide() {
        clearTimeout(timer.current)
        setPreview(undefined)
        setPictured(undefined)
      },
    }),
    [],
  )
  useEffect(() => () => clearTimeout(timer.current), [])

  // Centred on the event, kept inside the window.
  const place = useCallback(() => {
    const card = cardRef.current
    const frame = card?.offsetParent
    if (!card || !frame || !preview) return
    const { top } = frame.getBoundingClientRect()
    const height = card.offsetHeight
    const lowest = window.innerHeight - BOTTOM_EDGE - height - top
    card.style.top = `${Math.max(Math.min(preview.pos - height / 2, lowest), TOP_EDGE - top)}px`
  }, [preview])
  useLayoutEffect(place, [place, pictured])

  if (!preview) return null
  const { event, side, rest } = preview
  const onPicture = () => setPictured(event.slug)

  // With nothing but a picture to add, the card waits for it, and never opens if it is missing.
  const waiting = !rest && pictured !== event.slug

  return (
    <div
      key={event.slug}
      hidden={waiting}
      ref={cardRef}
      aria-hidden="true"
      className="glass pointer-events-none absolute z-10 w-[min(28rem,calc(50%-88px))] animate-in overflow-hidden rounded-xl duration-200 fade-in zoom-in-95 motion-reduce:animate-none"
      style={{ [side === 'left' ? 'left' : 'right']: 'calc(50% + 88px)' }}
    >
      <EventPicture src={event.image} className="aspect-[2/1] w-full" onReady={onPicture} />
      <div className="p-5">
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <KindMarker kind={event.kind} hollow={event.upcoming} className="size-3" />
          {KIND_META[event.kind].label}
          <EventMeta event={event} />
        </p>
        <p className="mt-3 font-heading text-lg leading-snug">{event.title}</p>
        {rest && (
          <p className="mt-2 line-clamp-6 text-sm text-pretty text-muted-foreground">{rest}</p>
        )}
        <p className="mt-3 text-xs text-foreground">Click to open</p>
      </div>
    </div>
  )
}
