import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { countPages, pdfUrl, readCvs } from '../scripts/cv/cvFiles.ts'
import { activePage } from '../src/components/layout/activePage.ts'
import { CvResolver, linkText, projectLinkText, shortPeriod } from '../src/lib/models/cvResolver.ts'
import { buildPortfolio } from '../src/lib/content/buildPortfolio.ts'
import { findCopyViolations } from '../src/lib/content/copyRules.ts'
import { cvSource } from '../src/lib/content/sources/cv.ts'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const readRaw = () =>
  Object.fromEntries(
    Object.entries(cvSource.files).map(([key, file]) => [key, JSON.parse(read(file))]),
  )

const { portfolio } = buildPortfolio(read('content/userdata.md'))
const resolveAll = (raw: Record<string, unknown>) => {
  const { site, cvs } = cvSource.build(raw)
  const resolver = new CvResolver(portfolio, site)
  return cvs.map((cv) => resolver.resolve(cv))
}

describe('content/cvs.json', () => {
  const cvs = resolveAll(readRaw())

  it('resolves every reference', () => {
    expect(cvs.map((cv) => cv.slug)).toEqual(['general', 'saas-full-stack', 'deep-learning'])
    for (const cv of cvs) {
      for (const section of cv.sections) {
        expect(cv[section].length, `${cv.slug}: ${section} is empty`).toBeGreaterThan(0)
      }
    }
  })

  it('dates every job and degree in a form applicant tracking systems read', () => {
    const date =
      /^((Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) )?\d{4} - (Present|((Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) )?\d{4})$/
    for (const { period } of cvs.flatMap((cv) => [...cv.experience, ...cv.education])) {
      expect(period).toMatch(date)
    }
  })

  it('has no seasons, which applicant tracking systems cannot read', () => {
    expect(JSON.stringify(cvs)).not.toMatch(/\b(Spring|Summer|Autumn|Winter) \d{4}/)
  })

  it('links the internship to the portal page, where the demo is', () => {
    const links = cvs.flatMap((cv) => cv.experience.map(({ link }) => link?.href)).filter(Boolean)
    expect(new Set(links)).toEqual(
      new Set(['https://elucktron.github.io/#/projects/elte-cybersec-portal']),
    )
  })

  it('leads the full-stack CV with What2Wear and the lab portal', () => {
    const cv = cvs.find(({ slug }) => slug === 'saas-full-stack')
    expect(cv?.projects.slice(0, 2).map(({ title }) => title)).toEqual([
      'What2Wear',
      'ELTE Cybersecurity Lab Portal',
    ])
  })

  it('has no phone number, crypto, referees or test sub-scores', () => {
    const everything = JSON.stringify([cvs, readRaw().cvs, portfolio.profile]).replace(
      /\b\d{4} - \d{4}\b/g,
      'years',
    )
    // Eight digits or more, with the separators people put between them.
    expect(everything).not.toMatch(/\+?\d(?:[\s().-]*\d){7,}/)
    // "phone camera" is fine, a phone number is not.
    expect(everything).not.toMatch(/tel:|(?:tele)?phone\s*(?:number|no\b|:)|\bmobile\s*:/i)
    const sheets = JSON.stringify(cvs)
    expect(sheets).not.toMatch(
      /\bcrypto\b|cryptocurrenc|trading|\bnfts?\b|referee|supervisor|hookah/i,
    )
    expect(sheets).not.toMatch(/(listening|reading|writing|speaking)\W+\d/i)
  })

  it('never uses a job title I do not hold', () => {
    expect(JSON.stringify(cvs)).not.toMatch(
      /(AI|machine[- ]learning|ML|deep[- ]learning|computer vision) engineer/i,
    )
  })

  it('follows the copy rules', () => {
    expect(findCopyViolations(cvs)).toEqual([])
  })
})

describe('the CV PDFs', () => {
  it.each(readCvs().map((state) => [state.cv.slug, state] as const))('%s', (slug, { current }) => {
    expect(current, `${slug} changed since its PDF was made: run "npm run cv:pdf"`).toBe(true)
    expect(countPages(readFileSync(pdfUrl(slug))), `${slug} should be one page`).toBe(1)
  })
})

describe('broken references', () => {
  /** The real data with one change in the full-stack template. */
  function withChange(change: Record<string, unknown>) {
    const raw = readRaw()
    Object.assign(raw.cvs.cvs[1], change)
    return () => resolveAll(raw)
  }

  it.each([
    [{ projects: [{ project: 'nope' }] }, /no project "nope"/],
    [{ experience: [{ experience: 'nope' }] }, /no experience "nope"/],
    [{ education: [{ education: 'nope' }] }, /no degree "nope"/],
    [{ recognition: ['nope'] }, /no recognition "nope"/],
    [{ skills: [{ group: 'Nope' }] }, /no skill group "Nope"/],
    [{ skills: [{ group: 'Backend', items: ['Nope'] }] }, /"Nope" is not a skill/],
    [{ certificates: ['Nope'] }, /no certificate "Nope"/],
    [{ slug: 'general' }, /share the slug/],
    [{ sections: ['profile', 'profile'] }, /appears twice/],
  ])('%j fails', (change, message) => {
    expect(withChange(change)).toThrow(message)
  })
})

describe('helpers', () => {
  it('shortens addresses for paper', () => {
    expect(linkText('https://www.linkedin.com/in/me/')).toBe('linkedin.com/in/me')
    expect(linkText('mailto:a@b.co')).toBe('a@b.co')
  })

  it('calls only a repository code', () => {
    expect(projectLinkText('https://github.com/me/app')).toBe('Code on GitHub')
    expect(projectLinkText('https://github.com/elte-cybersec')).toBe('github.com/elte-cybersec')
    expect(projectLinkText('https://github.com/elte-cybersec/')).toBe('github.com/elte-cybersec')
    expect(projectLinkText('https://example.org/')).toBe('example.org')
  })

  it('writes every date in one style', () => {
    expect(shortPeriod('November 2026')).toBe('Nov 2026')
    expect(shortPeriod('Mar 2026 to May 2026')).toBe('Mar 2026 - May 2026')
    expect(shortPeriod('Mar to May 2026')).toBe('Mar 2026 - May 2026')
    expect(shortPeriod('Dec 2025 to Mar 2026')).toBe('Dec 2025 - Mar 2026')
    expect(shortPeriod('Autumn 2026 to present', '2026-09')).toBe('Sep 2026 - Present')
    expect(shortPeriod('Spring 2025')).toBe('2025')
    expect(shortPeriod('2015 to 2020', '2015')).toBe('2015 - 2020')
  })

  it('finds the menu page of an address', () => {
    expect(activePage('/')).toEqual({ key: 'home', exact: true })
    expect(activePage('/cv')).toEqual({ key: 'cv', exact: true })
    expect(activePage('/projects/what2wear')).toEqual({ key: 'projects', exact: false })
    expect(activePage('/hackathons/blupest')).toEqual({ key: 'news', exact: false })
  })
})
