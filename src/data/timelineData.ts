import { formatDate } from '@/utils/date'
import portfolio from './portfolio'

/** Newest first. Equal dates keep the order of userdata.md. */
export const timeline = [...portfolio.timeline]
  .sort((a, b) => b.date.localeCompare(a.date))
  .map((event) => ({ ...event, label: event.dateLabel ?? formatDate(event.date) }))

export type TimelineEntry = (typeof timeline)[number]
