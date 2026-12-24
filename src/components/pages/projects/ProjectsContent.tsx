import SectionCard from '@/components/ui/SectionCard'
import type { PageProps } from '../registry'
import PageShell from '../PageShell'
import FilterBar from './filters/FilterBar'
import ProjectLists from './ProjectLists'
import { useProjectFilters } from './useProjectFilters'

/** Every project: the filters, then the list they leave. */
export default function ProjectsContent({ page }: PageProps) {
  const { filters, shown, unfiltered, actions } = useProjectFilters()

  return (
    <PageShell page={page}>
      <SectionCard title={page.title} subtitle={page.intro}>
        <FilterBar filters={filters} count={shown.length} actions={actions} />
        <div className="mt-8">
          {shown.length > 0 ? (
            <ProjectLists projects={shown} foldable={unfiltered} />
          ) : (
            <p className="py-16 text-center text-muted-foreground">
              No project matches these filters.
            </p>
          )}
        </div>
      </SectionCard>
    </PageShell>
  )
}
