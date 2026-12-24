import { useParams } from 'react-router'
import { BackLink, Paragraphs } from '@/components/detail/DetailParts'
import EventCourses from '@/components/pages/news/EventCourses'
import EventMeta from '@/components/pages/news/EventMeta'
import EventPicture from '@/components/pages/news/EventPicture'
import EventPosts from '@/components/pages/news/EventPosts'
import KindMarker from '@/components/pages/news/KindMarker'
import { KIND_META } from '@/components/pages/news/kinds'
import ActionLink from '@/components/ui/ActionLink'
import { getEvent } from '@/data/timelineData'
import { useDocumentTitle } from '@/components/layout/useDocumentTitle'
import type { Link } from '@/types/portfolio'
import NotFoundPage from './NotFoundPage'

/** Full page of one News event. */
export default function EventPage() {
  const { slug = '' } = useParams()
  const event = getEvent(slug)
  useDocumentTitle(event?.title ?? 'Page not found')
  if (!event) return <NotFoundPage />

  const { relatedHackathon: hackathon, relatedProject: project } = event
  const links: Link[] = []
  if (hackathon) {
    links.push({
      label: `Open the ${hackathon.project} page`,
      href: `/hackathons/${hackathon.slug}`,
      kind: 'route',
    })
  }
  if (project) {
    links.push({
      label: `Open the ${project.title} project page`,
      href: `/projects/${project.slug}`,
      kind: 'route',
    })
  }

  return (
    <article className="mx-auto max-w-4xl px-5 pt-10 pb-24">
      <BackLink fallback="/news" label="Back" />
      <div className="glass-panel mt-6 overflow-hidden rounded-2xl">
        <EventPicture
          key={event.slug}
          src={event.image}
          alt={event.imageAlt ?? event.title}
          className="aspect-[2/1] w-full border-b border-border"
        />
        <div className="px-6 py-10 sm:px-10 sm:py-14">
          <header className="text-center">
            <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <KindMarker kind={event.kind} hollow={event.upcoming} className="size-3.5" />
              {KIND_META[event.kind].label}
              <EventMeta event={event} />
            </p>
            <h1 className="mt-4 text-3xl leading-tight text-balance sm:text-5xl">{event.title}</h1>
          </header>

          <div className="mx-auto mt-10 max-w-[65ch]">
            <Paragraphs items={event.description} />
            <EventCourses courses={event.courses} />
            <EventPosts event={event} />
            {links.length > 0 && (
              <div className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3">
                {links.map((link) => (
                  <ActionLink
                    key={link.href}
                    link={link}
                    className="min-w-0 shrink text-center whitespace-normal pointer-coarse:min-h-11"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
