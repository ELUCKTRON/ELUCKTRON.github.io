import type { LinkedInPost } from '../content/sources/linkedin.ts'
import type { TimelineEvent } from '../content/schema.ts'
import { formatDate } from '../../utils/date.ts'
import { slugify } from '../../utils/slugify.ts'

export type EventPost = Pick<
  LinkedInPost,
  'slug' | 'title' | 'summary' | 'body' | 'tags' | 'url'
> & {
  /** Day the post was published, e.g. "16 Nov 2026". */
  label: string
}

export interface MergedEvent extends TimelineEvent {
  slug: string
  /** Date text shown to visitors. */
  label: string
  /** LinkedIn posts about this event, newest first. */
  posts: EventPost[]
  /** The event exists only because of its post: the description is the post itself. */
  fromPost: boolean
}

const toEventPost = ({ slug, title, summary, body, tags, url, date }: LinkedInPost): EventPost => ({
  slug,
  title,
  summary,
  body,
  tags,
  url,
  label: formatDate(date),
})

/**
 * One list of events from two sources: "# Timeline" entries and LinkedIn posts. A post joins the
 * entry named by its `event` slug; any other post is an event of its own, dated by month because
 * the day on a post is the day I wrote it. Newest first; on equal dates the major events lead.
 */
export function mergeTimeline(events: TimelineEvent[], posts: LinkedInPost[]): MergedEvent[] {
  const merged: MergedEvent[] = events.map((event) => ({
    ...event,
    slug: event.slug ?? slugify(event.title),
    label: event.dateLabel ?? formatDate(event.date),
    posts: [],
    fromPost: false,
  }))
  const bySlug = new Map(merged.map((event) => [event.slug, event]))

  for (const post of posts.toSorted((a, b) => b.date.localeCompare(a.date))) {
    const match = post.event ? bySlug.get(post.event) : undefined
    if (match) {
      match.posts.push(toEventPost(post))
      continue
    }
    const month = post.date.slice(0, 7)
    merged.push({
      title: post.title,
      slug: post.slug,
      date: month,
      label: formatDate(month),
      kind: post.kind,
      upcoming: false,
      major: false,
      description: [post.summary, ...(post.body ?? [])],
      courses: [],
      posts: [toEventPost(post)],
      fromPost: true,
    })
  }

  return merged.toSorted(
    (a, b) => b.date.localeCompare(a.date) || Number(b.major) - Number(a.major),
  )
}
