import type { TimelineKind } from '@/types/portfolio'

export type MarkerShape = 'circle' | 'diamond' | 'square' | 'triangle' | 'hexagon'

/** Each event kind has its own colour (CSS token) and shape, so kinds stay apart without colour too. */
export const KIND_META: Record<TimelineKind, { label: string; shape: MarkerShape; token: string }> =
  {
    study: { label: 'Study', shape: 'circle', token: '--kind-study' },
    course: { label: 'Course', shape: 'diamond', token: '--kind-course' },
    work: { label: 'Work', shape: 'square', token: '--kind-work' },
    hackathon: { label: 'Hackathon', shape: 'triangle', token: '--kind-hackathon' },
    life: { label: 'Life', shape: 'hexagon', token: '--kind-life' },
  }

export const KIND_ORDER = Object.keys(KIND_META) as TimelineKind[]
