import PageShell from './PageShell'
import type { PageProps } from './registry'

/** Fallback for a page key with no component yet: the route still renders. */
export default function PlaceholderPage({ page }: PageProps) {
  return (
    <PageShell page={page}>
      <div className="rounded-md border border-dashed border-border p-8 font-mono text-sm text-muted-foreground">
        {page.key}: page not built yet
      </div>
    </PageShell>
  )
}
