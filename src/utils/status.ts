import type { Status } from '@/types/portfolio'

export const STATUS_LABELS: Record<Status, string> = {
  built: 'Built',
  designed: 'Designed',
  concept: 'Concept',
}

/** Plain explanation of each status, so built work and paper designs are never confused. */
export const STATUS_DESCRIPTIONS: Record<Status, string> = {
  built: 'Built and working.',
  designed: 'A concept and a clickable mock demo. Nothing physical has been built yet.',
  concept: 'Pitched only, nothing built.',
}
