import SectionCard from '@/components/ui/SectionCard'
import { timeline } from '@/data/timelineData'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import type { PageProps } from '../registry'
import PageShell from '../PageShell'
import GenomeList from './GenomeList'
import GenomeVertical from './GenomeVertical'
import KindMarker from './KindMarker'
import { KIND_META, KIND_ORDER } from './kinds'

export default function NewsSection({ page }: PageProps) {
  const wide = useMediaQuery('(min-width: 768px)')
  const kindsInUse = KIND_ORDER.filter((kind) => timeline.some((event) => event.kind === kind))

  return (
    <PageShell page={page}>
      <SectionCard eyebrow="News" title={page.intro ?? page.title}>
        <ul aria-label="Event kinds" className="mb-6 flex flex-wrap gap-x-6 gap-y-2">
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
        {wide ? <GenomeVertical events={timeline} /> : <GenomeList events={timeline} />}
      </SectionCard>
    </PageShell>
  )
}
