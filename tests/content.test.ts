import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildPortfolio } from '../src/lib/content/buildPortfolio.ts'
import { checkText, findCopyViolations } from '../src/lib/content/copyRules.ts'
import { parseMarkdown, splitList } from '../src/lib/parser/parseMarkdown.ts'
import { slugify } from '../src/utils/slugify.ts'
import { EMPTY_FILTERS, filterProjects, tagGroups } from '../src/utils/projectFilters.ts'

const real = readFileSync(new URL('../content/userdata.md', import.meta.url), 'utf8')

/** Smallest valid file, with extra lines appended inside the Projects or Timeline collection. */
function minimal(extraProject = '', timeline = '') {
  return `
# Pages
## Home
- key: home
# Profile
## Name
- fullName: Full Name
- location: Here
- headline: Head.
- summary: Sum.
- availability: Now.
- email: a@b.co
### About
Text.
### Contact
Text.
# Network
# Timeline
${timeline}
# Hackathons
# Projects
## One
- slug: one
- status: built
- oneLiner: Does a thing.
- stack: A, B
${extraProject}
# Coursework
# Experience
# Education
# Recognition
`
}

describe('real content/userdata.md', () => {
  const { portfolio } = buildPortfolio(real)

  it('parses and validates', () => {
    expect(portfolio.profile.name).toBe('Saeed Khanloo')
    expect(portfolio.hackathons).toHaveLength(2)
    expect(portfolio.projects.filter((p) => p.featured)).toHaveLength(4)
  })

  it('follows the copy rules', () => {
    expect(findCopyViolations(portfolio)).toEqual([])
  })

  it('spells names exactly', () => {
    expect(portfolio.profile.fullName).toBe('Saeed Fathallah KhanlooBrise')
    const team = portfolio.hackathons.flatMap((h) => h.team)
    expect(team).toEqual(
      expect.arrayContaining(['Konstantin Sereda', 'Simone Mattioli', 'Andreas Herzinger']),
    )
  })

  it('keeps hackathon work marked as not built', () => {
    for (const hackathon of portfolio.hackathons) {
      expect(hackathon.status).not.toBe('built')
      expect(hackathon.honestLimits.length).toBeGreaterThan(0)
      expect(hackathon.aiNote.length).toBeGreaterThan(0)
    }
  })

  // Generic checks only: this repo is public, so named private terms live in private/BRIEF.md.
  it('contains no private links or phone numbers', () => {
    const json = JSON.stringify(portfolio).toLowerCase()
    for (const term of ['claude.site', 'claude.ai/', '+36', '+98']) {
      expect(json).not.toContain(term)
    }
  })
})

describe('parser', () => {
  it('splits lists on commas outside parentheses', () => {
    expect(splitList('a, b (c, d), e')).toEqual(['a', 'b (c, d)', 'e'])
  })

  it('joins indented continuation lines', () => {
    const [collection] = parseMarkdown('# C\n## I\n- key: one\n  two\n')
    expect(collection.items[0].fields[0].value).toBe('one two')
  })

  it('ignores comments', () => {
    const [collection] = parseMarkdown('<!--\n# Not\n-->\n# C\n## I <!-- x -->\n')
    expect(collection.name).toBe('C')
    expect(collection.items[0].title).toBe('I')
  })

  it('reports the line of a malformed field', () => {
    expect(() => parseMarkdown('# C\n## I\n- no colon here\n')).toThrow(/line 3/)
  })
})

describe('builder', () => {
  it('accepts the minimal file', () => {
    expect(buildPortfolio(minimal()).portfolio.projects).toHaveLength(1)
  })

  it('rejects unknown keys with their line', () => {
    expect(() => buildPortfolio(minimal('- colour: red'))).toThrow(/Unknown key "colour"/)
  })

  it('rejects a bad status value', () => {
    expect(() => buildPortfolio(minimal().replace('status: built', 'status: done'))).toThrow(
      /"status" in "One"/,
    )
  })

  it('hides drafts and strips todo notes', () => {
    const result = buildPortfolio(minimal('- todo: later\n## Two\n- draft: true\n- slug: two'))
    expect(result.portfolio.projects.map((p) => p.slug)).toEqual(['one'])
    expect(result.drafts).toBe(1)
    expect(result.todos).toBe(1)
    expect(JSON.stringify(result.portfolio)).not.toContain('later')
  })

  it('parses links by target type', () => {
    const { portfolio } = buildPortfolio(
      minimal('- link: Site | https://x.dev\n- link: Mail | mailto:a@b.co'),
    )
    expect(portfolio.projects[0].links.map((l) => l.kind)).toEqual(['external', 'email'])
  })

  it('accepts project videos as asset files or YouTube links', () => {
    expect(
      buildPortfolio(minimal('- video: projects/one/demo.mp4')).portfolio.projects[0].video,
    ).toBe('projects/one/demo.mp4')
    expect(
      buildPortfolio(minimal('- video: https://youtu.be/abcdef123')).portfolio.projects[0].video,
    ).toContain('youtu.be')
    expect(() => buildPortfolio(minimal('- video: projects/one/demo.mov'))).toThrow(/YouTube link/)
  })

  it('rejects links that are not https, mailto, section or route', () => {
    expect(() => buildPortfolio(minimal('- link: Old | http://x.dev'))).toThrow(/Link target/)
  })
})

describe('timeline', () => {
  const event = (title: string, date: string, extra = '') =>
    `## ${title}\n- date: ${date}\n- kind: study\n${extra}\n### Description\nText.\n`

  it('validates dates and kinds', () => {
    expect(() => buildPortfolio(minimal('', event('Bad', '2026-13')))).toThrow(/YYYY/)
    expect(() =>
      buildPortfolio(minimal('', event('Bad', '2026').replace('study', 'party'))),
    ).toThrow(/"kind" in "Bad"/)
  })

  it('rejects links to unknown hackathons', () => {
    expect(() => buildPortfolio(minimal('', event('E', '2026', '- hackathon: nope')))).toThrow(
      /unknown hackathon "nope"/,
    )
  })

  it('rejects image paths outside public/assets', () => {
    expect(() => buildPortfolio(minimal('', event('E', '2026', '- image: ../secret.jpg')))).toThrow(
      /public\/assets/,
    )
  })

  it('gives every event in the real file its own page address', () => {
    const { portfolio } = buildPortfolio(real)
    const slugs = portfolio.timeline.map((e) => e.slug ?? slugify(e.title))
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('puts the upcoming item first in the real file', () => {
    const { portfolio } = buildPortfolio(real)
    const newest = [...portfolio.timeline].sort((a, b) => b.date.localeCompare(a.date))[0]
    expect(newest.upcoming).toBe(true)
    expect(portfolio.timeline.length).toBeGreaterThan(10)
  })
})

describe('copy rules', () => {
  it('flags em-dashes, banned words and "not X, but Y"', () => {
    expect(checkText('Fast — and light')).toContain('em-dash')
    expect(checkText('I am passionate about it')[0]).toMatch(/banned word/)
    expect(checkText('Leveraging data')[0]).toMatch(/banned word/)
    expect(checkText('It is not a toy, but a tool')).toContain('"not X, but Y" construction')
  })

  it('bans "dynamic" as filler but allows "dynamics" as a subject', () => {
    expect(checkText('A dynamic team')[0]).toMatch(/banned word/)
    expect(checkText('Kinematics, dynamics and energy')).toEqual([])
  })

  it('allows en-dashes and ordinary words', () => {
    expect(checkText('Dec 2025 – Mar 2026, Climate Innovation Community')).toEqual([])
  })
})

describe('project filters', () => {
  const { portfolio } = buildPortfolio(real)
  const all = portfolio.projects

  it('shows every project with no filters, featured first', () => {
    const shown = filterProjects(all, EMPTY_FILTERS)
    expect(shown).toHaveLength(all.length)
    expect(shown[0].featured).toBe(true)
  })

  it('filters by language, stack and name (all selected tags must match)', () => {
    const java = filterProjects(all, { ...EMPTY_FILTERS, tags: ['java'] })
    expect(java.map((p) => p.slug)).toEqual(
      expect.arrayContaining(['arena-battle-sim', 'labyrinth']),
    )
    expect(java.every((p) => p.languages.includes('Java'))).toBe(true)
    const reactAndPhp = filterProjects(all, { ...EMPTY_FILTERS, tags: ['React', 'PHP'] })
    expect(reactAndPhp.map((p) => p.slug)).toEqual(['family-budget-tracker'])
    expect(filterProjects(all, { ...EMPTY_FILTERS, search: 'wear' })[0].slug).toBe('what2wear')
  })

  it('splits applied work from coursework', () => {
    const applied = filterProjects(all, { ...EMPTY_FILTERS, quick: 'applied' })
    expect(applied.map((p) => p.slug).sort()).toEqual(['elte-cybersec-portal', 'what2wear'])
    const coursework = filterProjects(all, { ...EMPTY_FILTERS, quick: 'coursework' })
    expect(coursework.length + applied.length).toBe(all.length)
  })

  it('does not repeat a language in the stack tags', () => {
    const { languages, stack } = tagGroups(all)
    const langs = new Set(languages.map((t) => t.tag.toLowerCase()))
    expect(stack.some((t) => langs.has(t.tag.toLowerCase()))).toBe(false)
  })
})
