import { memo } from 'react'
import './cv-sheet.css'
import CvSection from './CvSection'
import CvSheetHeader from './CvSheetHeader'
import type { Cv } from '@/lib/models/cvResolver'

/**
 * One A4 page of paper, in one column: applicant tracking systems read straight across the page
 * and mix up side columns. Its look on screen and on paper is in cv-sheet.css and cv-print.css.
 */
function CvSheet({ cv }: { cv: Cv }) {
  return (
    <article aria-label={`${cv.label} CV`} className="cv-sheet">
      <CvSheetHeader headline={cv.headline} seeking={cv.seeking} />
      <div className="cv-body">
        {cv.sections.map((section) => (
          <CvSection key={section} section={section} cv={cv} />
        ))}
      </div>
    </article>
  )
}

export default memo(CvSheet)
