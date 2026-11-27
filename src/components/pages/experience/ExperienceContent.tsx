import SectionCard from '@/components/ui/SectionCard'
import PageShell from '../PageShell'
import type { PageProps } from '../registry'
import GitGraph from './GitGraph'

export default function ExperienceContent({ page }: PageProps) {
  return (
    <PageShell page={page}>
      <SectionCard
        eyebrow="Experience"
        title={page.intro ?? 'Each role is a branch off main.'}
        subtitle="Roles that ran at the same time run side by side. Click a commit to open it."
      >
        <div className="max-w-3xl">
          <GitGraph />
        </div>
      </SectionCard>
    </PageShell>
  )
}
