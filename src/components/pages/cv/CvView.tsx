import { profile } from '@/data/profileData'
import CvSheet from './CvSheet'
import type { Cv } from '@/lib/models/cvResolver'
import printCss from './cv-print.css?inline'
import { usePrintTitle } from './usePrintTitle'

/** One CV version: the sheet, and the print rules while it is on screen. */
export default function CvView({ cv }: { cv: Cv }) {
  usePrintTitle(`${profile.name} CV, ${cv.label}`)

  return (
    <>
      <style>{printCss}</style>
      <CvSheet cv={cv} />
    </>
  )
}
