import { DEPTH_STEPS, depthColor } from '@/utils/depth'

const STOPS = Array.from({ length: DEPTH_STEPS }, (_, index) =>
  depthColor(index / (DEPTH_STEPS - 1)),
)

/** Legend of the helix colours: near in time is warm, far is violet. */
export default function TimeRamp({ oldest }: { oldest: string }) {
  return (
    <p className="mt-4 flex items-center justify-center gap-3 font-mono text-xs text-muted-foreground">
      now
      <span
        aria-hidden="true"
        className="h-1 w-32 rounded-full"
        style={{ backgroundImage: `linear-gradient(to right, ${STOPS.join(', ')})` }}
      />
      <span className="sr-only">to</span>
      {oldest}
    </p>
  )
}
