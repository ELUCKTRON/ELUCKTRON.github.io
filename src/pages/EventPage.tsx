import { ArrowRight } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { BackLink, Paragraphs } from '@/components/detail/DetailParts'
import KindMarker from '@/components/pages/news/KindMarker'
import { KIND_META } from '@/components/pages/news/kinds'
import AssetImage from '@/components/ui/AssetImage'
import { getEvent } from '@/data/timelineData'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import NotFoundPage from './NotFoundPage'

/** Full page of one News event. */
export default function EventPage() {
  const { slug = '' } = useParams()
  const event = getEvent(slug)
  useDocumentTitle(event?.title)
  if (!event) return <NotFoundPage />

  return (
    <article className="mx-auto max-w-4xl px-5 pt-10 pb-24">
      <BackLink fallback="/news" label="Back" />
      <div className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-[0_24px_48px_-28px_rgb(0_0_0/0.7)] sm:p-10">
        <p className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <KindMarker kind={event.kind} hollow={event.upcoming} className="size-3.5" />
          <span>{KIND_META[event.kind].label}</span>
          <span aria-hidden="true">/</span>
          <span>{event.upcoming ? `Upcoming, ${event.label}` : event.label}</span>
        </p>
        <h1 className="mt-4 text-4xl leading-tight text-balance sm:text-5xl">{event.title}</h1>

        {event.image && (
          <AssetImage
            src={event.image}
            alt={event.imageAlt ?? event.title}
            aspect="aspect-[2/1]"
            className="mt-10"
          />
        )}

        <div className="mt-10 max-w-2xl">
          <Paragraphs items={event.description} />
        </div>

        {event.relatedProject && (
          <Link
            to={`/projects/${event.relatedProject.slug}`}
            className="mt-10 inline-flex items-center gap-1.5 underline decoration-primary/60 underline-offset-[6px] hover:decoration-primary"
          >
            Open the {event.relatedProject.title} project page
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        )}
      </div>
    </article>
  )
}
