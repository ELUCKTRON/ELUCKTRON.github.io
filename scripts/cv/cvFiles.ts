import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { cvPdf, CvResolver, type Cv } from '../../src/lib/models/cvResolver.ts'
import { buildPortfolio } from '../../src/lib/content/buildPortfolio.ts'
import { cvSource } from '../../src/lib/content/sources/cv.ts'

const ROOT = new URL('../../', import.meta.url)
const SHEET = 'src/components/pages/cv/'

/** Files that decide how a sheet looks. A change in one of them makes every PDF old. */
const LOOK = [
  'cv-sheet.css',
  'cv-print.css',
  'CvAwards.tsx',
  'CvCourses.tsx',
  'CvEntryBlock.tsx',
  'CvFacts.tsx',
  'CvLink.tsx',
  'CvSection.tsx',
  'CvSheet.tsx',
  'CvSheetHeader.tsx',
  'CvSkills.tsx',
  'CvText.tsx',
]
  .map((file) => SHEET + file)
  .concat('scripts/cv/printFonts.ts', 'scripts/cv/static-fonts.py')

/** Where a component imports from does not change the sheet, so moving a file keeps the PDFs. */
const withoutImports = (code: string) => code.replace(/^import .*$/gm, '')

/** Fingerprint of each PDF's content when it was made, by CV slug. */
export const LOCK_FILE = new URL('cv-pdf.lock.json', import.meta.url)

const read = (file: string) => readFileSync(new URL(file, ROOT), 'utf8').replaceAll('\r\n', '\n')

const { portfolio } = buildPortfolio(read('content/userdata.md'))

/** The PDF of a CV. */
export const pdfUrl = (slug: string) =>
  new URL(`public/assets/${cvPdf(portfolio.profile.name, slug)}`, ROOT)

export interface CvState {
  cv: Cv
  fingerprint: string
  /** The PDF exists and was made from this content. */
  current: boolean
}

export function readLock(): Record<string, string> {
  return existsSync(LOCK_FILE) ? JSON.parse(readFileSync(LOCK_FILE, 'utf8')) : {}
}

/** Every CV with what its PDF should contain, read from content/ as the site reads it. */
export function readCvs(): CvState[] {
  const raw = Object.fromEntries(
    Object.entries(cvSource.files).map(([key, file]) => [key, JSON.parse(read(file))]),
  )
  const { site, cvs } = cvSource.build(raw)
  const { name, email, location, links } = portfolio.profile
  const resolver = new CvResolver(portfolio, site)
  const look = LOOK.map((file) => withoutImports(read(file)))
  const lock = readLock()

  return cvs.map((built) => {
    const cv = resolver.resolve(built)
    // The page's own texts (summary, draft) are not on the sheet.
    const { summary: _summary, draft: _draft, ...sheet } = cv
    const fingerprint = createHash('sha256')
      .update(JSON.stringify([sheet, site, name, email, location, links, look]))
      .digest('hex')
      .slice(0, 16)
    return {
      cv,
      fingerprint,
      current: lock[cv.slug] === fingerprint && existsSync(pdfUrl(cv.slug)),
    }
  })
}

/** Pages of a PDF made by Chrome, which leaves its page objects uncompressed. */
export function countPages(pdf: Buffer) {
  return pdf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g)?.length ?? 0
}
