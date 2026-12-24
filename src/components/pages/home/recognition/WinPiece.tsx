import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import Medal from '@/components/ui/medal/Medal'
import StatusTag from '@/components/ui/StatusTag'
import type { Win } from '@/data/homeData'
import AwardSheet from './AwardSheet'

/** One won place: the number as the picture, then what it was for. */
export default function WinPiece({ win }: { win: Win }) {
  const { award, hackathon } = win
  const sheet = hackathon.certificates.at(0)
  const [place, ...rest] = hackathon.result.split(' ')
  return (
    <li className="group relative grid justify-items-center px-2 py-8 text-center first:pt-0 md:row-span-6 md:grid-rows-subgrid md:px-8 md:py-2 md:first:pt-2">
      <p className="font-heading text-8xl leading-none font-semibold tracking-tighter sm:text-9xl">
        <Medal rank={hackathon.rank}>{place}</Medal>
        <span className="sr-only"> {rest.join(' ')}</span>
      </p>
      <h3 className="mt-4 text-xl text-balance sm:text-2xl">
        <Link
          to={`/hackathons/${hackathon.slug}`}
          className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-3 focus-visible:after:ring-ring/60"
        >
          {hackathon.title}
          <ArrowRight
            aria-hidden="true"
            className="ml-1.5 inline size-5 text-highlight transition-transform group-hover:translate-x-1"
          />
        </Link>
      </h3>
      <p className="mt-2 font-mono text-[11px] text-muted-foreground">
        {[award.place, award.date].filter(Boolean).join(', ')}
      </p>
      <p className="mt-4 max-w-md text-pretty text-foreground/85">{award.summary}</p>
      <p className="mt-4 flex items-center gap-2.5 text-sm">
        {hackathon.project}
        <StatusTag status={hackathon.status} />
      </p>
      {sheet && <AwardSheet certificate={sheet} />}
    </li>
  )
}
