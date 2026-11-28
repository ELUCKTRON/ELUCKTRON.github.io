import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import SectionCard from '@/components/ui/SectionCard'
import { projects } from '@/data/projectsData'
import {
  filterProjects,
  tagGroups,
  QUICK_FILTERS,
  type ProjectFilterState,
  type QuickFilter,
} from '@/utils/projectFilters'
import type { PageProps } from '../registry'
import PageShell from '../PageShell'
import ProjectFilters from './ProjectFilters'
import ProjectTile from './ProjectTile'

const groups = tagGroups(projects)

function readFilters(params: URLSearchParams): ProjectFilterState {
  const show = params.get('show')
  return {
    quick: (QUICK_FILTERS as readonly string[]).includes(show ?? '')
      ? (show as QuickFilter)
      : 'all',
    search: params.get('q') ?? '',
    tags: params.getAll('tag'),
  }
}

/**
 * Every project in an app-store grid with filters. The filters live in the address
 * (?show=…&q=…&tag=…&tag=…), so Back from a project returns to the same filtered list.
 */
export default function ProjectsContent({ page }: PageProps) {
  const [params, setParams] = useSearchParams()
  const query = params.toString()
  const filters = useMemo(() => readFilters(new URLSearchParams(query)), [query])
  const shown = useMemo(() => filterProjects(projects, filters), [filters])

  const update = (next: ProjectFilterState) => {
    const search = new URLSearchParams()
    if (next.quick !== 'all') search.set('show', next.quick)
    if (next.search) search.set('q', next.search)
    next.tags.forEach((tag) => search.append('tag', tag))
    setParams(search, { replace: true, preventScrollReset: true })
  }

  const toggleTag = (tag: string) => {
    const on = filters.tags.some((value) => value.toLowerCase() === tag.toLowerCase())
    update({
      ...filters,
      tags: on
        ? filters.tags.filter((value) => value.toLowerCase() !== tag.toLowerCase())
        : [...filters.tags, tag],
    })
  }
  const clearAll = () => update({ quick: 'all', search: '', tags: [] })

  return (
    <PageShell page={page}>
      <SectionCard
        eyebrow="Projects"
        title={page.intro ?? 'All projects'}
        subtitle={`${shown.length} of ${projects.length} projects`}
      >
        <div className="rounded-2xl border border-border bg-card/50 p-4 sm:p-5">
          <ProjectFilters
            filters={filters}
            groups={groups}
            onQuick={(quick) => update({ ...filters, quick })}
            onSearch={(search) => update({ ...filters, search })}
            onToggleTag={toggleTag}
            onClearAll={clearAll}
          />
        </div>

        {shown.length > 0 ? (
          <ul aria-label="Projects" className="mt-6 grid gap-4 md:grid-cols-2">
            {shown.map((project) => (
              <li key={project.slug}>
                <ProjectTile project={project} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
            No project matches these filters.{' '}
            <button
              type="button"
              onClick={clearAll}
              className="text-highlight underline underline-offset-4"
            >
              Clear filters
            </button>
          </div>
        )}
      </SectionCard>
    </PageShell>
  )
}
