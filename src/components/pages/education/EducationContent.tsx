import { educationTree } from '@/data/educationData'
import PageShell from '../PageShell'
import type { PageProps } from '../registry'
import Bookshelf from './Bookshelf'

export default function EducationContent({ page }: PageProps) {
  return (
    <PageShell page={page}>
      <ul
        aria-label="Legend"
        className="mx-auto mb-8 flex w-fit flex-wrap justify-center gap-x-6 gap-y-2 rounded-2xl border border-border bg-card px-5 py-3 font-mono text-xs text-muted-foreground"
      >
        <li className="flex items-center gap-2">
          <span className="h-4 w-1.5 bg-primary [clip-path:polygon(0_0,100%_0,100%_100%,50%_75%,0_100%)]" />
          bookmark: still reading (in progress)
        </li>
        <li>hover a book to read it, click to open it</li>
      </ul>
      <Bookshelf nodes={educationTree} />
    </PageShell>
  )
}
