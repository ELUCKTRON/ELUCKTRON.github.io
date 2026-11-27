import { timeline } from '@/data/timelineData'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import type { SectionProps } from '../registry'
import SectionShell from '../SectionShell'
import GenomeList from './GenomeList'
import GenomeTimeline from './GenomeTimeline'
import KindMarker from './KindMarker'
import { KIND_META, KIND_ORDER } from './kinds'

// Open on the newest event that has happened, not on an upcoming one.
const initialIndex = Math.max(
  0,
  timeline.findIndex((event) => !event.upcoming),
)

export default function NewsSection({ section }: SectionProps) {
  const wide = useMediaQuery('(min-width: 768px)')
  const kindsInUse = KIND_ORDER.filter((kind) => timeline.some((event) => event.kind === kind))

  return (
    <SectionShell section={section}>
      <ul aria-label="Event kinds" className="-mt-6 mb-10 flex flex-wrap gap-x-6 gap-y-2">
        {kindsInUse.map((kind) => (
          <li
            key={kind}
            className="flex items-center gap-2 font-mono text-xs text-muted-foreground"
          >
            <KindMarker kind={kind} className="size-3.5" />
            {KIND_META[kind].label}
          </li>
        ))}
      </ul>
      {wide ? (
        <GenomeTimeline events={timeline} initialIndex={initialIndex} />
      ) : (
        <GenomeList events={timeline} initialIndex={initialIndex} />
      )}
    </SectionShell>
  )
}
