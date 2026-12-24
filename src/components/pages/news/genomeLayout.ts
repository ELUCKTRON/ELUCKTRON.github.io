import { yearOf } from '../../../utils/date.ts'

/** Closest two markers may sit, so the two sides of the helix can share its height. */
const STEP = 92
/** Free space between two events on the same side. */
const GAP = 32
/** Extra room for a year mark. */
const YEAR_ROOM = 40
/** Free space above the first event and below the last. */
const PADDING = 24

interface Dated {
  slug: string
  date: string
  upcoming: boolean
}

/** What an event needs to know of the whole timeline, so it stays the same under a filter. */
export interface Age {
  /** Place on the depth ramp: 0 = now, 1 = the oldest event. */
  depth: number
  /** The newest thing that has already happened. */
  latest: boolean
}

export interface Gene<T> {
  event: T
  /** Centre of the row, along the helix. */
  pos: number
  height: number
  side: 'left' | 'right'
}

export interface YearMark {
  year: string
  pos: number
}

const monthsOf = (date: string) => {
  const [year, month = '1'] = date.split('-')
  return Number(year) * 12 + Number(month)
}

/**
 * Age of each event (newest first) as a depth from 0 to 1. Logarithmic, so the busy last months
 * spread over the near colours and the early years still get their own.
 */
export function withAge<T extends Dated>(events: T[]): (T & Age)[] {
  const past = events.filter((event) => !event.upcoming).map((event) => monthsOf(event.date))
  const newest = Math.max(...past)
  const span = Math.log1p(newest - Math.min(...past)) || 1
  const latest = events.findIndex((event) => !event.upcoming)
  return events.map((event, index) => ({
    ...event,
    depth: event.upcoming ? 0 : Math.log1p(newest - monthsOf(event.date)) / span,
    latest: index === latest,
  }))
}

/** The year of each event that opens a new one. Upcoming events have no year mark. */
export function yearStarts(events: Dated[]) {
  const starts = new Map<string, string>()
  let shown: string | undefined
  for (const { slug, date, upcoming } of events) {
    const year = yearOf(date)
    if (upcoming || year === shown) continue
    starts.set(slug, year)
    shown = year
  }
  return starts
}

/**
 * Places events (newest first) along the helix, alternating right and left. Each one moves up as
 * far as the text on its own side allows, so no size of text can overlap.
 */
export function layoutGenome<T extends Dated>(events: T[], heightOf: (event: T) => number) {
  const starts = yearStarts(events)
  const years: YearMark[] = []
  const bottom = { left: PADDING, right: PADDING }
  let last: number | undefined

  const genes = events.map((event, index): Gene<T> => {
    const side = index % 2 === 0 ? 'right' : 'left'
    const height = heightOf(event)
    const year = starts.get(event.slug)
    const room = year ? YEAR_ROOM : 0
    const free = bottom[side] + (bottom[side] > PADDING ? GAP : 0) + height / 2
    const pos =
      last === undefined ? Math.max(free, PADDING + room + 22) : Math.max(free, last + STEP + room)
    if (year) years.push({ year, pos: last === undefined ? PADDING : (last + pos) / 2 })
    bottom[side] = pos + height / 2
    last = pos
    return { event, pos, height, side }
  })
  return { genes, years, length: Math.max(bottom.left, bottom.right) + PADDING }
}

/**
 * Events that show title and date only: the ones before the newest year in the list, unless they
 * are major. Returned by slug.
 */
export function compactEvents(events: (Dated & { major: boolean })[]) {
  const newestYear = yearOf(events.find((event) => !event.upcoming)?.date ?? '')
  return new Set(
    events
      .filter(({ major, upcoming, date }) => !major && !upcoming && yearOf(date) < newestYear)
      .map(({ slug }) => slug),
  )
}
