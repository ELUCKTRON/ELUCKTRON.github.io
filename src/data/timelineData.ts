import { formatDate } from '@/utils/date'
import { slugify } from '@/utils/slugify'
import { getHackathon } from './hackathonsData'
import portfolio from './portfolio'
import { getProject } from './projectsData'

/** Newest first. Equal dates keep the order of userdata.md. */
export const timeline = [...portfolio.timeline]
  .sort((a, b) => b.date.localeCompare(a.date))
  .map((event) => {
    const label = event.dateLabel ?? formatDate(event.date)
    const slug = event.slug ?? slugify(event.title)
    const hackathon = event.hackathon ? getHackathon(event.hackathon) : undefined
    // Only featured projects have a page.
    const project = event.project ? getProject(event.project) : undefined
    return {
      ...event,
      slug,
      /** Full date text. */
      label,
      /** Short text under the marker. */
      shortLabel: label.length <= 12 ? label : formatDate(event.date.slice(0, 7)),
      /** Clicking an event opens its hackathon page, or its own event page. */
      href: hackathon ? `/hackathons/${hackathon.slug}` : `/news/${slug}`,
      relatedProject: project,
    }
  })

export type TimelineEntry = (typeof timeline)[number]

export function getEvent(slug: string) {
  return timeline.find((event) => event.slug === slug)
}
