import { useParams } from 'react-router'
import DetailHeader from '@/components/detail/DetailHeader'
import {
  BackLink,
  Callout,
  DetailBlock,
  DetailPanel,
  Paragraphs,
} from '@/components/detail/DetailParts'
import FactStrip, { type Fact } from '@/components/detail/FactStrip'
import PageNav, { type PageLink } from '@/components/detail/PageNav'
import PipelineSection from '@/components/detail/pipeline/PipelineSection'
import PointList from '@/components/detail/PointList'
import ProjectMedia from '@/components/detail/ProjectMedia'
import StackList from '@/components/detail/StackList'
import ActionLink from '@/components/ui/ActionLink'
import { getProject, projectNeighbours } from '@/data/projectsData'
import { useDocumentTitle } from '@/components/layout/useDocumentTitle'
import { tagsOf } from '@/lib/models/projectFilters'
import type { Project } from '@/types/portfolio'
import NotFoundPage from './NotFoundPage'

const linkTo = (project: Project | undefined, label: string): PageLink | undefined =>
  project && { to: `/projects/${project.slug}`, label, title: project.title }

export default function ProjectPage() {
  const { slug = '' } = useParams()
  const project = getProject(slug)
  useDocumentTitle(project?.title ?? 'Page not found')
  if (!project) return <NotFoundPage />

  const facts: Fact[] = []
  if (project.period) facts.push(['When', project.period])
  if (project.context) facts.push(['Context', project.context])
  if (project.repoNote) facts.push(['Code', project.repoNote])
  const { previous, next } = projectNeighbours(slug)

  return (
    // The key resets the video when "next project" opens another page on the same route.
    <article key={project.slug} className="mx-auto max-w-5xl px-5 pt-10 pb-24">
      <BackLink fallback="/projects" label="Back" />
      <div className="mt-6">
        <DetailHeader
          kicker={project.subtitle}
          title={project.title}
          lead={project.oneLiner}
          status={project.status}
        >
          {project.links.length > 0 && (
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              {project.links.map((link) => (
                <ActionLink key={link.href} link={link} variant="outline" />
              ))}
            </div>
          )}
        </DetailHeader>
        <ProjectMedia project={project} />
        <FactStrip items={facts}>
          <StackList items={tagsOf(project)} />
        </FactStrip>
        {project.why.length > 0 && (
          <DetailBlock title="Why I built it">
            <Paragraphs items={project.why} />
          </DetailBlock>
        )}
        <PipelineSection
          name={project.title}
          steps={project.pipeline}
          note={project.pipelineNote}
        />
        {project.howItWorks.length > 0 && (
          <DetailPanel title="How it works" className="mt-14">
            <PointList items={project.howItWorks} />
          </DetailPanel>
        )}
        {project.built.length > 0 && (
          <DetailPanel title="What I built" className="mt-14">
            <PointList items={project.built} />
          </DetailPanel>
        )}
        {project.learned.length > 0 && (
          <DetailBlock title="What I learned">
            <Paragraphs items={project.learned} />
          </DetailBlock>
        )}
        {project.honestNote.length > 0 && (
          <Callout title="Honest note">
            <Paragraphs items={project.honestNote} />
          </Callout>
        )}
        <PageNav
          label="More projects"
          previous={linkTo(previous, 'Previous project')}
          next={linkTo(next, 'Next project')}
          all={{ to: '/projects', label: 'All projects' }}
        />
      </div>
    </article>
  )
}
