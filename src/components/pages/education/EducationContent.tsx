import { educationTree } from '@/data/educationData'
import PageShell from '../PageShell'
import type { PageProps } from '../registry'
import Bookshelf from './Bookshelf'

export default function EducationContent({ page }: PageProps) {
  return (
    <PageShell page={page}>
      <ul
        aria-label="Legend"
        className="-mt-4 mb-12 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-muted-foreground"
      >
        <li className="flex items-center gap-2">
          <span className="h-4 w-1.5 bg-primary [clip-path:polygon(0_0,100%_0,100%_100%,50%_75%,0_100%)]" />
          bookmark: still reading (in progress)
        </li>
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-4 rounded-[2px] bg-kind-work/75" /> label: has details
        </li>
      </ul>
      <Bookshelf nodes={educationTree} />
    </PageShell>
  )
}
