import SectionCard from '@/components/ui/SectionCard'
import PageShell from '../PageShell'
import type { PageProps } from '../registry'
import GitGraph from './GitGraph'

export default function ExperienceContent({ page }: PageProps) {
  return (
    <PageShell page={page}>
      <SectionCard>
        <div className="mx-auto max-w-3xl">
          <p className="mb-12 text-center font-mono text-xs text-muted-foreground">
            Each role is a branch off main. Roles that ran at the same time run side by side. Click
            a commit to open it.
          </p>
          <GitGraph />
        </div>
      </SectionCard>
    </PageShell>
  )
}
