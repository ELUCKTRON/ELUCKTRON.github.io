import { memo } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import SlidingIndicator from '@/components/ui/SlidingIndicator'
import { cvHref, cvs } from '@/data/cvData'

/** Wraps between words only, never at the hyphen of "Full-stack". */
function WholeWords({ text }: { text: string }) {
  return (
    <span>
      {text.split(' ').map((word, index) => (
        <span key={index}>
          {index > 0 && ' '}
          <span className="whitespace-nowrap">{word}</span>
        </span>
      ))}
    </span>
  )
}

/** Pills for every CV version. They are links: Back returns to the version shown before. */
function CvSwitcher({ current }: { current: string }) {
  return (
    <nav aria-label="CV versions" className="flex justify-center">
      <div className="glass-panel max-w-full overflow-x-auto rounded-2xl p-1 sm:rounded-full">
        <div className="relative">
          <SlidingIndicator index={cvs.findIndex((cv) => cv.slug === current)} count={cvs.length} />
          <ul className="grid auto-cols-fr grid-flow-col">
            {cvs.map((cv) => (
              <li key={cv.slug}>
                <Link
                  to={cvHref(cv.slug)}
                  preventScrollReset
                  aria-current={cv.slug === current ? 'page' : undefined}
                  className={cn(
                    'relative flex h-full min-h-10 items-center justify-center rounded-full px-3 py-1.5 text-center text-sm leading-tight font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:px-4 md:px-3 md:text-[0.8125rem] min-[54rem]:px-6 min-[54rem]:text-sm',
                    cv.slug === current && 'text-foreground',
                  )}
                >
                  <WholeWords text={cv.label} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  )
}

export default memo(CvSwitcher)
