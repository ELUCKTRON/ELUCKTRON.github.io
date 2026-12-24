import { ChevronDown } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { cn } from '@/lib/utils'
import { useDisclosure } from './useDisclosure'

// The CV data loads with the menu, so it stays out of the first download.
const loadList = () => import('./CvVersionsList')
const CvVersionsList = lazy(loadList)
const preload = () => void loadList().catch(() => {})

/** The arrow next to "CV": a short list of the CV versions. */
export default function CvVersionsMenu() {
  const { open, toggle, rootRef, triggerRef } = useDisclosure()

  return (
    <div ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        onPointerEnter={preload}
        onFocus={preload}
        aria-expanded={open}
        aria-controls="cv-versions"
        aria-label="CV versions"
        className="absolute inset-y-0 right-1.5 my-auto grid size-6 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <ChevronDown
          aria-hidden="true"
          className={cn('size-3.5 motion-safe:transition-transform', open && 'rotate-180')}
        />
      </button>
      <div id="cv-versions" hidden={!open}>
        {open && (
          <ErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <CvVersionsList />
            </Suspense>
          </ErrorBoundary>
        )}
      </div>
    </div>
  )
}
