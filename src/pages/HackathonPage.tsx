import type { ReactNode } from 'react'
import { useParams } from 'react-router'
import {
  BackLink,
  BulletList,
  Callout,
  DetailBlock,
  Facts,
  NumberedList,
  Paragraphs,
} from '@/components/detail/DetailParts'
import AssetImage from '@/components/ui/AssetImage'
import StatusTag from '@/components/ui/StatusTag'
import { getHackathon } from '@/data/hackathonsData'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { STATUS_DESCRIPTIONS } from '@/utils/status'
import NotFoundPage from './NotFoundPage'

export default function HackathonPage() {
  const { slug = '' } = useParams()
  const hackathon = getHackathon(slug)
  useDocumentTitle(hackathon ? `${hackathon.project}, ${hackathon.title}` : undefined)
  if (!hackathon) return <NotFoundPage />

  const facts: [string, ReactNode][] = [
    ['Result', hackathon.result],
    ['When and where', `${hackathon.date}, ${hackathon.place}`],
  ]
  if (hackathon.schedule.length) {
    facts.push([
      'Schedule',
      <span key="schedule" className="flex flex-col gap-1">
        {hackathon.schedule.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </span>,
    ])
  }
  facts.push(['Team', hackathon.team.join(', ')])
  facts.push(['Organisers', hackathon.organisers.join(', ')])
  if (hackathon.partners.length) facts.push(['Also involved', hackathon.partners.join(', ')])

  return (
    <article className="mx-auto max-w-6xl px-5 pt-10 pb-24">
      <BackLink fallback="/news" label="Back" />
      <div className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-[0_24px_48px_-28px_rgb(0_0_0/0.7)] sm:p-10">
        <header className="max-w-3xl">
          <p className="font-heading text-3xl text-kind-hackathon">
            {hackathon.result}, {hackathon.title}
          </p>
          <h1 className="mt-4 text-5xl leading-tight sm:text-6xl">
            {hackathon.project}
            {hackathon.projectNote && (
              <span className="ml-3 align-middle font-sans text-base text-muted-foreground">
                ({hackathon.projectNote})
              </span>
            )}
          </h1>
          <p className="mt-5 font-heading text-2xl leading-snug text-pretty text-muted-foreground">
            {hackathon.oneLiner}
          </p>
          <p className="mt-6 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <StatusTag status={hackathon.status} />
            {STATUS_DESCRIPTIONS[hackathon.status]}
          </p>
        </header>

        <AssetImage
          src={hackathon.image}
          alt={hackathon.imageAlt ?? hackathon.project}
          aspect="aspect-[2/1]"
          className="mt-12"
        />

        <div className="mt-4 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
          <div>
            {hackathon.problem.length > 0 && (
              <DetailBlock title="The problem">
                <Paragraphs items={hackathon.problem} />
              </DetailBlock>
            )}
            <DetailBlock title="My part">
              <NumberedList items={hackathon.myPart} />
            </DetailBlock>
            {hackathon.teamWork.length > 0 && (
              <DetailBlock title="What the team did">
                <BulletList items={hackathon.teamWork} />
              </DetailBlock>
            )}
            {hackathon.conceptElements.length > 0 && (
              <DetailBlock title="Concept elements">
                <BulletList items={hackathon.conceptElements} />
              </DetailBlock>
            )}
            {hackathon.estimates.length > 0 && (
              <DetailBlock title="Business estimates">
                <p className="mb-4 text-sm text-muted-foreground">
                  Estimates from the hackathon, not measured.
                </p>
                <BulletList items={hackathon.estimates} />
              </DetailBlock>
            )}
            <Callout title="Honest limits">
              <BulletList items={hackathon.honestLimits} />
            </Callout>
            {hackathon.aiNote.length > 0 && (
              <section className="mt-10 border-t border-border pt-6 text-sm text-muted-foreground">
                <h2 className="font-sans text-sm font-medium text-foreground">AI assistance</h2>
                <div className="mt-2 space-y-2">
                  {hackathon.aiNote.map((note) => (
                    <p key={note}>{note}</p>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="lg:pt-14">
            <Facts items={facts} />
          </aside>
        </div>
      </div>
    </article>
  )
}
