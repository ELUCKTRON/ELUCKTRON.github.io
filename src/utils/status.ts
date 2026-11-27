import type { Status } from '@/types/portfolio'

/** Plain explanation of each status, so built work and paper designs are never confused. */
export const STATUS_DESCRIPTIONS: Record<Status, string> = {
  built: 'Built and working.',
  designed: 'Designed: a concept and a clickable mock demo. Nothing physical has been built yet.',
  concept: 'Concept only: pitched, nothing built.',
}
