import type { Portfolio, Project } from '../content/schema.ts'
import type { BuiltCv, CvProjectRef, CvSectionKey, CvSkillGroup } from '../content/sources/cv.ts'
import { slugify } from '../../utils/slugify.ts'

/** The PDF of a CV, inside public/assets/. */
export const cvPdf = (name: string, slug: string) => `cv/${slugify(name)}-cv-${slug}.pdf`

/** One block of a sheet: a job, a project, a degree, a course or an award. */
export interface CvEntry {
  title: string
  /** Shown after the title: what a project was for. */
  context?: string
  /** Employer or school. */
  org?: string
  period?: string
  /** A line of its own, e.g. the result of a degree. */
  note?: string
  stack?: string[]
  link?: { href: string; text: string }
  bullets: string[]
}

/** A CV with every fact in place, ready to draw. */
export interface Cv {
  slug: string
  label: string
  summary: string
  draft: boolean
  headline: string
  seeking: string
  profile: string
  sections: CvSectionKey[]
  coursework: CvEntry[]
  projects: CvEntry[]
  experience: CvEntry[]
  education: CvEntry[]
  /** Titles, with the year when the title does not say it. */
  recognition: string[]
  skills: CvSkillGroup[]
  languages: BuiltCv['languages']
  certificates: BuiltCv['certificates']
}

/** Readable address for paper: "https://www.linkedin.com/in/me/" -> "linkedin.com/in/me". */
export function linkText(href: string) {
  return href.replace(/^(https?:\/\/|mailto:)(www\.)?/, '').replace(/\/$/, '')
}

const MONTH =
  /\b(January|February|March|April|June|July|August|September|October|November|December)\b/g

const MONTH_NAMES = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')

/**
 * Dates the way applicant tracking systems read them: "Mar 2026 to May 2026" -> "Mar 2026 - May 2026".
 * They do not know seasons, so `start` ("2026-09") turns "Autumn 2026 to present" into "Sep 2026 - Present",
 * and a season without a known month becomes its year: "Spring 2025" -> "2025".
 */
export function shortPeriod(period: string, start?: string) {
  const month = MONTH_NAMES[Number(start?.split('-')[1]) - 1]
  return period
    .replace(MONTH, (name) => name.slice(0, 3))
    .replace(/^(Spring|Summer|Autumn|Winter)(?= \d{4} to )/, (season) => month ?? season)
    .replace(/^(Spring|Summer|Autumn|Winter) (?=\d{4}$)/, '')
    .replace(' to ', ' - ')
    .replace(/^(\w{3}) - (\w{3} (\d{4}))$/, '$1 $3 - $2')
    .replace(/present$/, 'Present')
}

/** Fills a CV's references with the facts of userdata.md. An unknown reference throws. */
export class CvResolver {
  private readonly portfolio: Portfolio
  private readonly site: string

  /** `site`: address of this site, for links to its own pages. */
  constructor(portfolio: Portfolio, site: string) {
    this.portfolio = portfolio
    this.site = site
  }

  resolve(cv: BuiltCv): Cv {
    const find = <T>(items: T[], ref: string, keyOf: (item: T) => string, kind: string): T => {
      const found = items.find((item) => keyOf(item) === ref)
      if (!found) throw new Error(`cvs.json, ${cv.slug}: no ${kind} "${ref}" in userdata.md`)
      return found
    }
    const { projects, hackathons, experience, recognition } = this.portfolio

    const toProject = (ref: CvProjectRef): CvEntry => {
      if ('project' in ref) {
        const project = find(projects, ref.project, (item) => item.slug, 'project')
        return {
          title: project.title,
          period: project.period && shortPeriod(project.period),
          context: ref.note,
          stack: ref.stack ?? project.stack,
          link: this.projectLink(project, ref.page),
          bullets: ref.bullets ?? [project.oneLiner],
        }
      }
      if ('hackathon' in ref) {
        const hackathon = find(hackathons, ref.hackathon, (item) => item.slug, 'hackathon')
        return {
          title: hackathon.project,
          period: shortPeriod(hackathon.date),
          // The status keeps paper designs apart from built work.
          context:
            ref.note ?? `${hackathon.result}, ${hackathon.title}. Status: ${hackathon.status}`,
          stack: ref.stack,
          link: ref.page
            ? { href: `${this.site}/#/hackathons/${hackathon.slug}`, text: ref.page }
            : undefined,
          bullets: ref.bullets ?? [hackathon.oneLiner],
        }
      }
      const { note: context, link: href, ...project } = ref
      const link = href ? { href, text: projectLinkText(href) } : undefined
      return { ...project, context, link }
    }

    return {
      ...cv,
      coursework: cv.coursework.map(({ title, period, text }) => ({
        title,
        period,
        bullets: [text],
      })),
      projects: cv.projects.map(toProject),
      experience: cv.experience.map((ref) => {
        const job = find(experience, ref.experience, (item) => slugify(item.title), 'experience')
        return {
          title: job.title,
          org: job.org,
          period: shortPeriod(job.period, job.start),
          link:
            ref.page && job.project
              ? { href: `${this.site}/#/projects/${job.project}`, text: ref.page }
              : undefined,
          bullets: ref.bullets ?? [job.summary],
        }
      }),
      education: cv.education.map(({ title, school, period, result, bullets }) => ({
        title,
        org: school,
        period: shortPeriod(period),
        note: result,
        bullets,
      })),
      recognition: cv.recognition.map((ref) => {
        const award = find(recognition, ref, (item) => slugify(item.title), 'recognition')
        // Most award titles already say the year.
        const year = award.date?.match(/\d{4}/)?.[0]
        const dated = year !== undefined && award.title.includes(year)
        return dated || !award.date ? award.title : `${award.title}, ${award.date}`
      }),
    }
  }

  private projectLink({ slug, links }: Project, page?: string) {
    if (page) return { href: `${this.site}/#/projects/${slug}`, text: page }
    const href = links.find((link) => link.kind === 'external')?.href
    return href ? { href, text: projectLinkText(href) } : undefined
  }
}

/**
 * Repository names are long, so they read "Code on GitHub". The page of an organisation is not the
 * code: it shows its address, like a live site.
 */
export function projectLinkText(href: string) {
  const { hostname, pathname } = new URL(href)
  const repository = hostname === 'github.com' && /^\/[^/]+\/[^/]+/.test(pathname)
  return repository ? 'Code on GitHub' : linkText(href)
}
