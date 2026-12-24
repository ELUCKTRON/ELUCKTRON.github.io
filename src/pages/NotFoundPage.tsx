import { Link } from 'react-router'
import ScanCover from '@/components/ui/scan/ScanCover'
import { buttonVariants } from '@/components/ui/button'
import { useDocumentTitle } from '@/components/layout/useDocumentTitle'
import { cn } from '@/lib/utils'

/** Shown for unknown addresses: the sensor looked, and nothing is there. */
export default function NotFoundPage() {
  useDocumentTitle('Page not found')
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 text-center sm:py-24">
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="relative aspect-[16/9]">
          <ScanCover empty seed="404" title="404" labels={['Nothing detected here']} />
        </div>
        <div className="p-6 sm:p-10">
          <h1 className="text-2xl text-balance sm:text-4xl">There is no page at this address.</h1>
          <p className="mt-3 text-pretty text-muted-foreground">
            The link may be old, or it has a typo.
          </p>
          <p className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/" className={cn(buttonVariants({ size: 'lg' }), 'px-4 text-base')}>
              Go to the home page
            </Link>
            <Link
              to="/projects"
              className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'px-4 text-base')}
            >
              See my projects
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
