import type { TimelineKind } from '@/types/portfolio'
import { DEPTH_STEPS } from '@/utils/depth'
import type { HelixColors } from './helixScene'
import { KIND_META, KIND_ORDER } from './kinds'

/** The colours of the helix in the theme that is on now. */
export function readColors(): HelixColors {
  const style = getComputedStyle(document.documentElement)
  const value = (token: string) => style.getPropertyValue(token).trim()
  return {
    ramp: Array.from({ length: DEPTH_STEPS }, (_, index) => value(`--depth-${index + 1}`)),
    rung: value('--foreground'),
    kinds: Object.fromEntries(
      KIND_ORDER.map((kind): [TimelineKind, string] => [kind, value(KIND_META[kind].token)]),
    ) as HelixColors['kinds'],
  }
}
