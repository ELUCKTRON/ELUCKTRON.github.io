import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useSectionNavigation } from '@/hooks/useSectionNavigation'

interface DetailPlaceholderProps {
  title: string
  summary: string
  /** Home section to return to. */
  backTo: 'projects' | 'hackathons'
}

/** Temporary detail page until Phase 4. Proves routing and deep links work. */
export default function DetailPlaceholder({ title, summary, backTo }: DetailPlaceholderProps) {
  const goTo = useSectionNavigation()

  return (
    <article className="mx-auto max-w-3xl px-5 py-16">
      <Button variant="ghost" onClick={() => goTo(backTo)} className="-ml-2.5">
        <ArrowLeft data-icon="inline-start" />
        Back to {backTo}
      </Button>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-3 text-muted-foreground">{summary}</p>
      <p className="mt-10 rounded-lg border border-dashed border-border p-6 font-mono text-sm text-muted-foreground">
        detail page: built in phase 4
      </p>
    </article>
  )
}
