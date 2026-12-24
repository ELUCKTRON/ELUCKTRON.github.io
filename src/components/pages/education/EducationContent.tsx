import SectionCard from '@/components/ui/SectionCard'
import PageShell from '../PageShell'
import type { PageProps } from '../registry'
import Library from './Library'

export default function EducationContent({ page }: PageProps) {
  return (
    <PageShell page={page}>
      <SectionCard title={page.intro ?? page.title}>
        <Library />
      </SectionCard>
    </PageShell>
  )
}
