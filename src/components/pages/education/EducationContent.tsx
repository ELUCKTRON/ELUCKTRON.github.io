import { educationTree } from '@/data/educationData'
import PageShell from '../PageShell'
import type { PageProps } from '../registry'
import CircuitTree from './CircuitTree'

export default function EducationContent({ page }: PageProps) {
  return (
    <PageShell page={page}>
      <ul
        aria-label="Legend"
        className="mb-10 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-muted-foreground"
      >
        <li className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-kind-course" /> finished
        </li>
        <li className="flex items-center gap-2">
          <span className="size-2.5 rounded-full border-[1.5px] border-kind-course" /> in progress
        </li>
        <li className="flex items-center gap-2">
          <span className="text-foreground underline decoration-kind-course/50 underline-offset-4">
            underlined
          </span>
          opens for details
        </li>
      </ul>
      <CircuitTree nodes={educationTree} />
    </PageShell>
  )
}
