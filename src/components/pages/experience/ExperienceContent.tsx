import PageShell from '../PageShell'
import type { PageProps } from '../registry'
import GitGraph from './GitGraph'

export default function ExperienceContent({ page }: PageProps) {
  return (
    <PageShell page={page}>
      <p className="-mt-4 mb-10 font-mono text-xs text-muted-foreground">
        Each role is a branch off main. Roles that ran at the same time run side by side. Click a
        commit to open it.
      </p>
      <GitGraph />
    </PageShell>
  )
}
