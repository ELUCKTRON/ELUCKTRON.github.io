import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { diffCourses } from '../scripts/syncCourses.ts'
import { dye, forLightText, luminance } from '../src/components/pages/education/bookColors.ts'
import { HoverCardStore } from '../src/components/pages/education/hover/HoverCardStore.ts'
import { flightPose, turnTransform } from '../src/components/pages/education/reader/flight.ts'
import { filterShelves } from '../src/components/pages/education/shelf/filterShelves.ts'
import { countLines, spineSize } from '../src/components/pages/education/shelf/spineLayout.ts'
import { buildPortfolio } from '../src/lib/content/buildPortfolio.ts'
import {
  buildShelves,
  coursesSource,
  type EducationFile,
  type SyncedCourse,
} from '../src/lib/content/sources/courses.ts'

const read = (file: string) => readFileSync(new URL(`../content/${file}`, import.meta.url), 'utf8')
const synced = JSON.parse(read('courses.json')) as SyncedCourse[]
const site = JSON.parse(read('education.json')) as EducationFile

const course = (name: string, extra: Partial<SyncedCourse> = {}): SyncedCourse => ({
  name,
  color: '#112233',
  description: 'From the synced file.',
  topics: [],
  url: '',
  ...extra,
})

const shelf = (key: string, repoPrefixes: string[] = [], current = false) => ({
  ...{ key, title: key, school: 'School', period: '2026', current, repoPrefixes, details: [] },
})

const file = (courses: EducationFile['courses'] = []): EducationFile => ({
  defaultShelf: 'bsc',
  shelves: [shelf('msc', ['ELTE-MSC-'], true), shelf('bsc', ['ELTE-BSC-']), shelf('old')],
  courses,
})

const names = (shelves: ReturnType<typeof buildShelves>, key: string) =>
  shelves.find((s) => s.key === key)?.books.map((book) => book.name)

describe('real education data', () => {
  const { shelves } = coursesSource.build({ synced, site })
  const books = shelves.flatMap((s) => s.books)

  it('has the shelves in the agreed order', () => {
    expect(shelves.map((s) => s.key)).toEqual([
      'msc-ausir',
      'bsc-computer-science',
      'hackathons',
      'learning-and-development',
      'associate-electrical-technology',
    ])
  })

  it('shows every synced course once', () => {
    for (const { name } of synced) {
      expect(books.filter((book) => book.name === name)).toHaveLength(1)
    }
  })

  it('links only to pages that exist', () => {
    const { portfolio } = buildPortfolio(read('userdata.md'))
    const pages = new Set([
      ...portfolio.projects.filter((p) => p.featured || p.video).map((p) => `/projects/${p.slug}`),
      ...portfolio.hackathons.map((h) => `/hackathons/${h.slug}`),
    ])
    const linked = books.flatMap((book) => book.page ?? [])
    expect(linked).toContain('/projects/what2wear')
    expect(linked.filter((page) => !pages.has(page))).toEqual([])
  })

  it('stars courses on both degrees', () => {
    const [msc, bsc] = shelves
    expect(msc.books[0].name).toBe('3D Computer Vision')
    expect(bsc.books.filter((book) => book.starred).length).toBeGreaterThan(5)
  })

  it('marks every MSc course of the first semester as finished', () => {
    const open = shelves[0].books.filter((book) => !book.done).map((book) => book.name)
    expect(open).toEqual([])
    expect(shelves[0].books).toHaveLength(5)
  })
})

describe('merging both course files', () => {
  it('places by repository name, then by own course of that name, then on the default shelf', () => {
    const shelves = buildShelves(
      [course('A', { url: 'https://github.com/me/ELTE-MSC-A' }), course('B'), course('Vision')],
      file([{ shelf: 'msc', name: 'Vision', description: 'Mine.' }]),
    )
    expect(names(shelves, 'msc')).toEqual(['Vision', 'A'])
    expect(names(shelves, 'bsc')).toEqual(['B'])
  })

  it('lets the synced text win and keeps what only the site knows', () => {
    const [msc] = buildShelves(
      [course('Vision')],
      file([
        { shelf: 'msc', name: 'vision', description: 'Mine.', loved: 'Depth.', status: 'done' },
      ]),
    )
    expect(msc.books).toHaveLength(1)
    expect(msc.books[0]).toMatchObject({
      ...{ name: 'Vision', description: 'From the synced file.', loved: 'Depth.', done: true },
    })
  })

  it('keeps two different courses that share a name on different shelves', () => {
    const shelves = buildShelves(
      [course('Mathematics', { url: 'https://github.com/me/ELTE-BSC-Mathematics' })],
      file([{ shelf: 'old', name: 'Mathematics', description: 'An older one.' }]),
    )
    expect(names(shelves, 'bsc')).toEqual(['Mathematics'])
    expect(names(shelves, 'old')).toEqual(['Mathematics'])
  })

  it('puts starred courses first, in file order, and the rest after them', () => {
    const [msc] = buildShelves(
      [course('Old'), course('Vision'), course('New')],
      file([
        { shelf: 'msc', name: 'New' },
        { shelf: 'msc', name: 'Mine', description: 'Only here.' },
        { shelf: 'msc', name: 'Vision', starred: true },
        { shelf: 'msc', name: 'Old', starred: true },
      ]),
    )
    expect(msc.books.map((book) => book.name)).toEqual(['Vision', 'Old', 'Mine', 'New'])
    expect(msc.books.map((book) => book.starred)).toEqual([true, true, false, false])
  })

  it('needs no topics', () => {
    const shelves = buildShelves([], file([{ shelf: 'old', name: 'Bare', description: 'Mine.' }]))
    expect(shelves[2].books[0]).toMatchObject({ topics: [], built: [], starred: false, done: true })
  })

  it('names the course in its errors', () => {
    expect(() => buildShelves([], file([{ shelf: 'nope', name: 'X' }]))).toThrow(/no shelf "nope"/)
    expect(() => buildShelves([], file([{ shelf: 'bsc', name: 'X' }]))).toThrow(
      /"X" needs a description/,
    )
    expect(() => buildShelves([course('X'), course('X')], file())).toThrow(/"X" is on .* twice/)
    expect(() => coursesSource.build({ synced: [course('X', { color: 'red' })], site })).toThrow(
      /courses\.json is not valid:\n.*in "X"/,
    )
  })

  it('treats a broken copy rule in site text as an error', () => {
    const bad = file([{ shelf: 'bsc', name: 'X', description: 'A seamless course.' }])
    expect(() => coursesSource.build({ synced: [], site: bad })).toThrow(/banned word/)
  })
})

describe('sync:courses', () => {
  it('reports added, removed and changed courses', () => {
    const before = [course('Same'), course('Gone'), course('Edited')]
    const after = [course('Same'), course('Edited', { url: 'https://x.dev/a' }), course('New')]
    expect(diffCourses(before, after)).toEqual({
      ...{ added: ['New'], removed: ['Gone'], changed: ['Edited'] },
    })
  })
})

describe('book flight', () => {
  const path = {
    spine: { left: 100, top: 500, width: 50, height: 200 },
    cover: { left: 600, top: 100, width: 400, height: 600 },
  }

  it('starts as the spine on the shelf and ends as the cover in the middle', () => {
    const start = flightPose(path, 0)
    expect(800 + start.x).toBeCloseTo(125)
    expect(400 + start.y).toBeCloseTo(600)
    expect(start.scale * path.cover.height).toBeCloseTo(path.spine.height)
    expect(start.angle).toBe(90)
    // The visible side is exactly on the screen plane at both ends, so perspective changes nothing.
    expect(start.depth).toBeCloseTo(path.cover.width / 2)
    expect(flightPose(path, 1)).toMatchObject({ x: 0, y: 0, scale: 1, angle: 0 })
    expect(turnTransform(path, 1)).toBe('translateZ(-75px) rotateY(0deg)')
  })
})

describe('shelf helpers', () => {
  it('finds books by every word, ignoring accents, and keeps untouched shelves', () => {
    const { shelves } = coursesSource.build({ synced, site })
    expect(filterShelves(shelves, '  ')).toBe(shelves)
    const found = filterShelves(shelves, 'ransac point').flatMap((s) => s.books)
    expect(found.map((book) => book.name)).toEqual(['3D Computer Vision'])
    expect(filterShelves(shelves, 'bachelor of nothing')).toEqual([])
  })

  it('counts the lines of a title', () => {
    expect(countLines('Operating Systems', 20)).toBe(1)
    expect(countLines('Algorithms and Data Structures 1', 20)).toBe(2)
    expect(countLines('Donaudampfschifffahrtsgesellschaft', 20)).toBe(2)
  })

  it('makes a book thicker for a longer title', () => {
    const width = (title: string) => parseFloat(spineSize(title).width)
    expect(
      width('A very long course name that needs many lines on one spine '.repeat(2)),
    ).toBeGreaterThan(5)
    expect(width('Logic')).toBeLessThan(4)
  })

  it('darkens bright colours until white text is readable', () => {
    for (const { color } of synced) {
      const contrast = 1.05 / (luminance(forLightText(color)) + 0.05)
      expect(contrast).toBeGreaterThan(4.5)
    }
    expect(forLightText('#101820')).toBe('#101820')
  })

  it('dyes every synced colour deep enough for white text, and never grey', () => {
    const spread = (hex: string) => {
      const parts = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
      return Math.max(...parts) - Math.min(...parts)
    }
    for (const { color } of synced) {
      const dyed = dye(color)
      expect(dyed).toMatch(/^#[0-9a-f]{6}$/)
      expect(1.05 / (luminance(dyed) + 0.05)).toBeGreaterThan(4.5)
      expect(spread(dyed)).toBeGreaterThan(60)
    }
    // A grey stays the grey that was asked for.
    expect(dye('#808080')).toBe('#808080')
  })
})

describe('hover card', () => {
  const box = { left: 0, top: 0, width: 10, height: 10 }

  it('waits before the first card, then follows at once, and hide() also cancels a waiting card', () => {
    vi.useFakeTimers()
    const store = new HoverCardStore()
    store.show('a', () => box, 90)
    expect(store.getSnapshot()).toBeUndefined()
    vi.advanceTimersByTime(90)
    expect(store.getSnapshot()?.bookKey).toBe('a')
    store.show('b', () => box, 90)
    expect(store.getSnapshot()?.bookKey).toBe('b')
    store.hide()
    store.show('c', () => box, 90)
    store.hide()
    vi.runAllTimers()
    expect(store.getSnapshot()).toBeUndefined()
    vi.useRealTimers()
  })
})
