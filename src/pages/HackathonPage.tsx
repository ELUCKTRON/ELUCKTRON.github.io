import { useParams } from 'react-router'
import CertificateGallery from '@/components/detail/certificates/CertificateGallery'
import DetailHeader from '@/components/detail/DetailHeader'
import {
  BackLink,
  BulletList,
  Callout,
  DetailBlock,
  DetailPanel,
  Paragraphs,
} from '@/components/detail/DetailParts'
import HackathonFacts from '@/components/detail/HackathonFacts'
import HackathonVisual from '@/components/detail/HackathonVisual'
import PageNav, { type PageLink } from '@/components/detail/PageNav'
import PointList from '@/components/detail/PointList'
import ProblemAndIdea from '@/components/detail/ProblemAndIdea'
import SideLists from '@/components/detail/SideLists'
import Medal from '@/components/ui/medal/Medal'
import { getHackathon, hackathonNeighbours } from '@/data/hackathonsData'
import { useDocumentTitle } from '@/components/layout/useDocumentTitle'
import type { Hackathon } from '@/types/portfolio'
import { STATUS_DESCRIPTIONS } from '@/utils/status'
import NotFoundPage from './NotFoundPage'

const linkTo = (hackathon: Hackathon | undefined): PageLink | undefined =>
  hackathon && {
    to: `/hackathons/${hackathon.slug}`,
    label: `${hackathon.result}, ${hackathon.title}`,
    title: hackathon.project,
  }

/** One hackathon: problem, idea and my part first, then the team, the proof and the limits. */
export default function HackathonPage() {
  const { slug = '' } = useParams()
  const hackathon = getHackathon(slug)
  useDocumentTitle(hackathon ? `${hackathon.project}, ${hackathon.title}` : 'Page not found')
  if (!hackathon) return <NotFoundPage />
  const { previous, next } = hackathonNeighbours(slug)

  return (
    // The key closes an open certificate when the other hackathon opens on the same route.
    <article key={hackathon.slug} className="mx-auto max-w-5xl px-5 pt-10 pb-24">
      <BackLink fallback="/news" label="Back" />
      <div className="mt-6">
        <DetailHeader
          kicker={
            <>
              <Medal
                rank={hackathon.rank}
                className="font-heading text-3xl font-semibold sm:text-4xl"
              >
                {hackathon.result}
              </Medal>
              <span className="mt-1 block">{hackathon.title}</span>
            </>
          }
          title={hackathon.project}
          titleNote={hackathon.projectNote}
          lead={hackathon.oneLiner}
          status={hackathon.status}
          statusText={STATUS_DESCRIPTIONS[hackathon.status]}
        />
        <ProblemAndIdea hackathon={hackathon} />
        <HackathonVisual hackathon={hackathon} />
        <DetailPanel title="My part" className="mt-14">
          <PointList items={hackathon.myPart} />
        </DetailPanel>
        <SideLists hackathon={hackathon} />
        <HackathonFacts hackathon={hackathon} />
        <CertificateGallery certificates={hackathon.certificates} />
        <div className="mt-14 grid gap-6 md:grid-flow-col md:auto-cols-fr">
          {hackathon.learned.length > 0 && (
            <DetailPanel title="What I learned">
              <Paragraphs items={hackathon.learned} />
            </DetailPanel>
          )}
          <Callout title="Honest limits" className="mt-0">
            <BulletList items={hackathon.honestLimits} />
          </Callout>
        </div>
        {hackathon.aiNote.length > 0 && (
          <DetailBlock title="AI assistance">
            <Paragraphs items={hackathon.aiNote} />
          </DetailBlock>
        )}
        <PageNav
          label="More work"
          previous={linkTo(previous)}
          next={linkTo(next)}
          all={{ to: '/news', label: 'All news' }}
        />
      </div>
    </article>
  )
}
