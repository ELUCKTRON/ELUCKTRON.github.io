import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import AssetImage from '@/components/ui/AssetImage'
import type { TimelineEntry } from '@/data/timelineData'
import { KIND_META } from './kinds'
import KindMarker from './KindMarker'

interface EventDetailsProps {
  event: TimelineEntry
  /** Heading level inside the page outline. */
  headingLevel?: 'h3' | 'h4'
  /** Show the title (the mobile list already shows it in its button). */
  showTitle?: boolean
}

export default function EventDetails({
  event,
  headingLevel: Heading = 'h3',
  showTitle = true,
}: EventDetailsProps) {
  return (
    <div
      className={
        event.image
          ? 'grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] sm:gap-10'
          : 'max-w-2xl'
      }
    >
      <div className="sm:order-2">
        <p className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <KindMarker kind={event.kind} hollow={event.upcoming} className="size-3" />
          <span>{KIND_META[event.kind].label}</span>
          <span aria-hidden="true">/</span>
          <span>{event.upcoming ? `Upcoming, ${event.label}` : event.label}</span>
        </p>
        {showTitle && <Heading className="mt-3 text-2xl text-balance">{event.title}</Heading>}
        <div className="mt-4 space-y-3 text-pretty text-muted-foreground">
          {event.description.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        {event.page && (
          <Link
            to={event.page.href}
            className="mt-6 inline-flex items-center gap-1.5 text-foreground underline decoration-primary/60 underline-offset-[6px] hover:decoration-primary"
          >
            {event.page.label}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        )}
      </div>
      {event.image && (
        <AssetImage src={event.image} alt={event.imageAlt ?? event.title} className="sm:order-1" />
      )}
    </div>
  )
}
