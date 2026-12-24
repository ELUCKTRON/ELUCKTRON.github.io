import SectionCard from '@/components/ui/SectionCard'
import PageShell from '../PageShell'
import type { PageProps } from '../registry'
import GitGraph from './GitGraph'

export default function ExperienceContent({ page }: PageProps) {
  return (
    <PageShell page={page}>
      <SectionCard title={page.intro ?? page.title} subtitle={page.hint}>
        <GitGraph />
      </SectionCard>
    </PageShell>
  )
}
