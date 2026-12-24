import './follow-links.css'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { linkedInUrl } from '@/data/linkedinData'
import { pages, pathOf } from '@/data/pagesData'
import HelixMark from './HelixMark'
import LinkedInMark from './LinkedInMark'

const tileClass =
  'follow-tile glass-panel group flex h-full items-center gap-3.5 rounded-3xl p-3.5 min-[22rem]:gap-4 min-[22rem]:p-4 min-[22rem]:pr-5 sm:gap-6 sm:p-5 sm:pr-7 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none'
const arrowClass = 'follow-arrow ml-auto size-5 shrink-0 text-highlight'

function TileText({ title, children }: { title: string; children: ReactNode }) {
  return (
    <span className="min-w-0">
      <span className="block font-heading text-xl leading-tight font-semibold tracking-tight sm:text-2xl">
        {title}
      </span>
      <span className="mt-1 block text-sm text-pretty text-muted-foreground">{children}</span>
    </span>
  )
}

/** linkedin.com/in/ and my name; a narrow tile breaks the line between them. */
const [, site, name] = /^https:\/\/(?:www\.)?(.*\/)([^/]+)\/?$/.exec(linkedInUrl) ?? [
  '',
  '',
  linkedInUrl,
]

/** Two large buttons near the end of the page: everything that happened, and where to follow it. */
export default function FollowLinks() {
  const news = pages.find((page) => page.key === 'news')
  return (
    <section
      aria-label="Keep up with me"
      className="mx-auto w-full max-w-[66.5rem] px-5 py-10 sm:py-14"
    >
      <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
        {news && (
          <li className="min-w-0">
            <Link to={pathOf('news')} className={tileClass}>
              <HelixMark />
              <TileText title="All news">{news.intro}</TileText>
              <ArrowRight aria-hidden="true" className={arrowClass} />
            </Link>
          </li>
        )}
        <li className="min-w-0">
          <a href={linkedInUrl} target="_blank" rel="noreferrer" className={tileClass}>
            <LinkedInMark />
            <TileText title="Follow me on LinkedIn">
              <span className="wrap-break-word">
                {site}
                <wbr />
                {name}
              </span>
              <span className="sr-only"> (opens in a new tab)</span>
            </TileText>
            <ArrowUpRight aria-hidden="true" className={arrowClass} />
          </a>
        </li>
      </ul>
    </section>
  )
}
