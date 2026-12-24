import cvContent from 'virtual:content/cv'
import { cvPdf, CvResolver } from '@/lib/models/cvResolver'
import { pathOf } from './pagesData'
import portfolio from './portfolio'

const resolver = new CvResolver(portfolio, cvContent.site)

/** Every version of the CV, in the order of content/cvs.json. The first one is the default. */
export const cvs = cvContent.cvs.map((cv) => resolver.resolve(cv))

/** Address of this site, for the contact line of a sheet. */
export const siteUrl = cvContent.site

/** The CV with this slug, or the default one. */
export function getCv(slug: string | null) {
  return cvs.find((cv) => cv.slug === slug) ?? cvs[0]
}

/** The PDF of a CV, inside public/assets/. Made by `npm run cv:pdf`. */
export function cvFile(slug: string) {
  return cvPdf(portfolio.profile.name, slug)
}

/** Every version has its own address; the default one is the plain page. */
export function cvHref(slug: string) {
  return slug === cvs[0].slug ? pathOf('cv') : `${pathOf('cv')}?v=${slug}`
}
