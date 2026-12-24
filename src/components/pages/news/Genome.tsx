import { useMemo } from 'react'
import { timeline } from '@/data/timelineData'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { yearOf } from '@/utils/date'
import { withAge } from './genomeLayout'
import GenomeList from './GenomeList'
import GenomeVertical from './GenomeVertical'
import KindFilter, { type KindChoice } from './KindFilter'
import { KIND_ORDER } from './kinds'
import TimeRamp from './TimeRamp'
import { useEntryState } from '@/hooks/useEntryState'

/** Age and "latest" belong to the whole timeline, so a filter changes no colours. */
const EVENTS = withAge(timeline)
const OLDEST = EVENTS.at(-1)

const COUNTS: { kind: KindChoice; count: number }[] = [
  { kind: 'all', count: timeline.length },
  ...KIND_ORDER.map((kind) => ({
    kind,
    count: timeline.filter((event) => event.kind === kind).length,
  })).filter(({ count }) => count > 0),
]

/** The timeline with its filter. Picking a kind closes the gaps along the helix. */
export default function Genome() {
  const wide = useMediaQuery('(min-width: 48rem)')
  const [kind, setKind] = useEntryState<KindChoice>('newsKind', 'all')
  const events = useMemo(
    () => (kind === 'all' ? EVENTS : EVENTS.filter((event) => event.kind === kind)),
    [kind],
  )

  return (
    <>
      <KindFilter counts={COUNTS} value={kind} onChange={setKind} />
      {OLDEST && <TimeRamp oldest={yearOf(OLDEST.date)} />}
      <p aria-live="polite" className="sr-only">
        {events.length === 1 ? '1 event' : `${events.length} events`} shown
      </p>
      <div className="mt-6">
        {wide ? <GenomeVertical events={events} /> : <GenomeList events={events} />}
      </div>
    </>
  )
}
