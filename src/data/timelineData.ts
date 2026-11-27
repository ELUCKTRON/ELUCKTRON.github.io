import { formatDate } from '@/utils/date'
import { getHackathon } from './hackathonsData'
import portfolio from './portfolio'
import { getProject } from './projectsData'

function pageFor(event: (typeof portfolio.timeline)[number]) {
  if (event.hackathon && getHackathon(event.hackathon)) {
    return { href: `/hackathons/${event.hackathon}`, label: 'Open the hackathon page' }
  }
  // Only featured projects have a page.
  if (event.project && getProject(event.project)) {
    return { href: `/projects/${event.project}`, label: 'Open the project page' }
  }
  return undefined
}

/** Newest first. Equal dates keep the order of userdata.md. */
export const timeline = [...portfolio.timeline]
  .sort((a, b) => b.date.localeCompare(a.date))
  .map((event) => {
    const label = event.dateLabel ?? formatDate(event.date)
    return {
      ...event,
      /** Full date text for the details. */
      label,
      /** Short text under the marker. */
      shortLabel: label.length <= 12 ? label : formatDate(event.date.slice(0, 7)),
      page: pageFor(event),
    }
  })

export type TimelineEntry = (typeof timeline)[number]
