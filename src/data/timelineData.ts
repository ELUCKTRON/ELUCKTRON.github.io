import linkedin from 'virtual:content/linkedin'
import { mergeTimeline } from '@/lib/models/timelineMerge'
import { getHackathon } from './hackathonsData'
import portfolio from './portfolio'
import { getProject } from './projectsData'

/** "# Timeline" events and LinkedIn posts in one list, newest first. */
export const timeline = mergeTimeline(portfolio.timeline, linkedin.posts).map((event) => {
  const hackathon = event.hackathon ? getHackathon(event.hackathon) : undefined
  return {
    ...event,
    /** Clicking an event opens its hackathon page, or its own event page. */
    href: hackathon ? `/hackathons/${hackathon.slug}` : `/news/${event.slug}`,
    relatedHackathon: hackathon,
    relatedProject: event.project ? getProject(event.project) : undefined,
  }
})

export type TimelineEntry = (typeof timeline)[number]

export function getEvent(slug: string) {
  return timeline.find((event) => event.slug === slug)
}
