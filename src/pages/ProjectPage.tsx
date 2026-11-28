import type { ReactNode } from 'react'
import { useParams } from 'react-router'
import {
  BackLink,
  Callout,
  DetailBlock,
  Facts,
  NumberedList,
  Paragraphs,
} from '@/components/detail/DetailParts'
import AssetImage from '@/components/ui/AssetImage'
import StatusTag from '@/components/ui/StatusTag'
import Tag from '@/components/ui/Tag'
import VideoPlayer from '@/components/ui/VideoPlayer'
import { getProject } from '@/data/projectsData'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { STATUS_DESCRIPTIONS } from '@/utils/status'
import NotFoundPage from './NotFoundPage'

export default function ProjectPage() {
  const { slug = '' } = useParams()
  const project = getProject(slug)
  useDocumentTitle(project?.title)
  if (!project) return <NotFoundPage />

  const facts: [string, ReactNode][] = [['Status', STATUS_DESCRIPTIONS[project.status]]]
  if (project.period) facts.push(['When', project.period])
  if (project.context) facts.push(['Context', project.context])
  if (project.repoNote) facts.push(['Code', project.repoNote])
  if (project.links.length) {
    facts.push([
      'Links',
      <span key="links" className="flex flex-col gap-1.5">
        {project.links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className="underline decoration-primary/60 underline-offset-4 hover:decoration-primary"
          >
            {link.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
      </span>,
    ])
  }

  return (
    <article className="mx-auto max-w-6xl px-5 pt-10 pb-24">
      <BackLink fallback="/projects" label="Back" />
      <div className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-[0_24px_48px_-28px_rgb(0_0_0/0.7)] sm:p-10">
        <header className="max-w-3xl">
          <p className="flex flex-wrap items-center gap-3 font-mono text-xs text-muted-foreground">
            <StatusTag status={project.status} />
            {project.subtitle && <span>{project.subtitle}</span>}
          </p>
          <h1 className="mt-4 text-5xl leading-tight sm:text-6xl">{project.title}</h1>
          <p className="mt-5 font-heading text-2xl leading-snug text-pretty text-muted-foreground">
            {project.oneLiner}
          </p>
        </header>

        {/* A project with a video shows its thumbnail with a play button; otherwise its image. */}
        {project.video ? (
          <VideoPlayer
            src={project.video}
            poster={project.videoPoster ?? project.image}
            title={project.title}
            className="mt-12"
          />
        ) : (
          <AssetImage
            src={project.image}
            alt={project.imageAlt ?? project.title}
            aspect="aspect-[2/1]"
            className="mt-12"
          />
        )}

        <div className="mt-4 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
          <div>
            {project.built.length > 0 && (
              <DetailBlock title="What I built">
                <NumberedList items={project.built} />
              </DetailBlock>
            )}
            {project.honestNote.length > 0 && (
              <Callout title="Honest note">
                <Paragraphs items={project.honestNote} />
              </Callout>
            )}
          </div>

          <aside className="lg:pt-14">
            <Facts items={facts} />
            <div className="mt-8">
              <p className="font-mono text-xs text-muted-foreground">Stack</p>
              <ul className="mt-2.5 flex flex-wrap gap-1.5">
                {project.stack.map((item) => (
                  <li key={item}>
                    <Tag>{item}</Tag>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </article>
  )
}
