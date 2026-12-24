import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { selectedWork } from '@/data/homeData'
import { pathOf } from '@/data/pagesData'
import HomeSection from '../HomeSection'
import LeadPiece from './LeadPiece'
import SupportPiece from './SupportPiece'

/** One dominant piece across the page, and the others below it. */
export default function SelectedWork() {
  const [lead, ...others] = selectedWork
  if (!lead) return null

  return (
    <HomeSection title="Selected work" id="work" className="max-w-[90rem]">
      <LeadPiece project={lead} />
      <div className="mx-auto mt-14 flex max-w-[69.5rem] flex-col gap-x-8 gap-y-10 md:flex-row">
        {others.map((project) => (
          <SupportPiece key={project.slug} project={project} />
        ))}
      </div>
      <p className="mt-10 text-center">
        <Link
          to={pathOf('projects')}
          className="inline-flex items-center gap-1.5 rounded-sm underline decoration-highlight/60 underline-offset-[6px] hover:decoration-highlight focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          All projects
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </p>
    </HomeSection>
  )
}
