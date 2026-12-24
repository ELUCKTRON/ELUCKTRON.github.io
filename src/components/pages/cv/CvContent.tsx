import { useSearchParams } from 'react-router'
import { getCv } from '@/data/cvData'
import type { PageProps } from '../registry'
import PageShell from '../PageShell'
import CvSwitcher from './CvSwitcher'
import CvToolbar from './CvToolbar'
import CvView from './CvView'

const FADE = 'motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in'

/**
 * The CV page: a low heading and one row of controls, as wide as the sheet below it.
 * The open version lives in the address (?v=slug), so it can be linked to.
 */
export default function CvContent({ page }: PageProps) {
  const [params] = useSearchParams()
  const cv = getCv(params.get('v'))

  return (
    <PageShell page={page}>
      <section aria-labelledby="cv-heading" className="pt-10 pb-6 sm:pb-10">
        <header className="mx-auto max-w-3xl text-center">
          <h2 id="cv-heading" className="text-3xl text-balance sm:text-4xl">
            {page.intro ?? page.title}
          </h2>
          <p key={cv.slug} className={`mt-3 text-pretty text-muted-foreground ${FADE}`}>
            {cv.summary}
          </p>
        </header>
        <div className="mx-auto mt-7 mb-5 flex max-w-[42.5rem] flex-col items-center justify-between gap-4 md:flex-row min-[54rem]:max-w-[210mm]">
          <CvSwitcher current={cv.slug} />
          <CvToolbar cv={cv} />
        </div>
        <div key={cv.slug} className={`${FADE} motion-safe:slide-in-from-bottom-2`}>
          <CvView cv={cv} />
        </div>
      </section>
    </PageShell>
  )
}
