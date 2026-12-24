import SectionCard from '@/components/ui/SectionCard'
import type { PageProps } from '../registry'
import PageShell from '../PageShell'
import Genome from './Genome'

export default function NewsContent({ page }: PageProps) {
  return (
    <PageShell page={page}>
      <SectionCard title={page.intro ?? page.title}>
        <Genome />
      </SectionCard>
    </PageShell>
  )
}
