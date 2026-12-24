import type { NetworkLayer } from '@/types/portfolio'

export const LAYER_CAPTION: Record<NetworkLayer, string> = {
  start: 'Where I started',
  learned: 'What I learned',
  need: 'What a robot needs',
  goal: "Where I'm heading",
}

/** One colour per need of the robot, top to bottom: the depth ramp, near to far. */
const TONES = [
  'var(--depth-5)',
  'var(--depth-4)',
  'var(--depth-3)',
  'var(--depth-2)',
  'var(--depth-1)',
]

/** Nodes that lead to several needs, and the goal, have no tone of their own. */
export function toneColor(tone: number | undefined, fallback = 'var(--muted-foreground)') {
  return tone === undefined ? fallback : TONES[tone % TONES.length]
}

/** Seconds between one layer sending its signal and the next. */
export const LAYER_DELAY = 1.5
