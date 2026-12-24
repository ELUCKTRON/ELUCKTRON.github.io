import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { depthColor } from '../src/utils/depth.ts'
import {
  compactEvents,
  layoutGenome,
  withAge,
  yearStarts,
} from '../src/components/pages/news/genomeLayout.ts'
import { teaser } from '../src/components/pages/news/teaser.ts'
import { mergeTimeline } from '../src/lib/models/timelineMerge.ts'
import { buildPortfolio } from '../src/lib/content/buildPortfolio.ts'
import type { TimelineEvent } from '../src/lib/content/schema.ts'
import { linkedinSource, type LinkedInPost } from '../src/lib/content/sources/linkedin.ts'
import { slugify } from '../src/utils/slugify.ts'

const read = (file: string) => readFileSync(new URL(`../content/${file}`, import.meta.url), 'utf8')

const event = (title: string, date: string, major = false): TimelineEvent => ({
  title,
  date,
  kind: 'study',
  upcoming: false,
  major,
  courses: [],
  description: ['Text.'],
})

const post = (slug: string, date: string, extra: Partial<LinkedInPost> = {}): LinkedInPost => ({
  slug,
  date,
  type: 'post',
  kind: 'work',
  title: slug,
  summary: 'Summary.',
  tags: [],
  url: 'https://www.linkedin.com/feed/update/1/',
  ...extra,
})

describe('timeline merge', () => {
  it('adds a linked post to its event, newest post first', () => {
    const merged = mergeTimeline(
      [event('My Event', '2026-03')],
      [
        post('early', '2026-04-05', { event: 'my-event' }),
        post('late', '2026-05-26', { event: 'my-event' }),
      ],
    )
    expect(merged).toHaveLength(1)
    expect(merged[0].posts.map((entry) => entry.slug)).toEqual(['late', 'early'])
    expect(merged[0].fromPost).toBe(false)
  })

  it('turns other posts into events, dated by month', () => {
    const [newest] = mergeTimeline(
      [event('Old', '2025')],
      [post('new', '2026-12-11', { body: ['More.'] })],
    )
    expect(newest).toMatchObject({
      slug: 'new',
      label: 'Dec 2026',
      fromPost: true,
      description: ['Summary.', 'More.'],
    })
    expect(newest.posts[0].label).toBe('11 Dec 2026')
  })

  it('leads with the major event on equal dates, and never moves one past a newer date', () => {
    const merged = mergeTimeline(
      [event('Same month', '2026-11'), event('Major', '2026-11', true), event('Newer', '2026-12')],
      [post('Post', '2026-11-20')],
    )
    expect(merged.map((entry) => entry.title)).toEqual(['Newer', 'Major', 'Same month', 'Post'])
  })
})

describe('real news', () => {
  const { timeline } = buildPortfolio(read('userdata.md')).portfolio
  const { posts } = linkedinSource.build({ linkedin: JSON.parse(read('linkedin.json')) })
  const merged = mergeTimeline(timeline, posts)

  it('links every "event" to an existing Timeline entry', () => {
    const slugs = new Set(timeline.map((entry) => entry.slug ?? slugify(entry.title)))
    for (const { slug, event: target } of posts) {
      if (target) expect(slugs, `post "${slug}"`).toContain(target)
    }
  })

  it('keeps every post once and every event address unique', () => {
    expect(merged.flatMap((entry) => entry.posts)).toHaveLength(posts.length)
    expect(new Set(merged.map((entry) => entry.slug)).size).toBe(merged.length)
  })

  it('runs from newest to oldest, whatever is major', () => {
    const dates = merged.map((entry) => entry.date)
    expect(dates).toEqual(dates.toSorted((a, b) => b.localeCompare(a)))
  })

  it('shows the EIT Food hackathon with its confirmed day', () => {
    const food = merged.find((entry) => entry.slug === 'eit-food-challenge-labs-hungary-1st-place')
    expect(food?.label).toBe('14 Nov 2026')
    expect(food?.posts).toHaveLength(1)
  })
})

describe('genome layout', () => {
  const events = [
    { ...event('Next', '2027-02'), slug: 'next', upcoming: true },
    { ...event('A', '2026-12'), slug: 'a' },
    { ...event('B', '2026-01'), slug: 'b' },
    { ...event('C', '2015'), slug: 'c' },
    { ...event('D', '2011', true), slug: 'd' },
  ]

  it.each([20, 90, 160, 480])('never overlaps text on one side (rows of %i px)', (height) => {
    const { genes, years, length } = layoutGenome(events, () => height)
    for (const side of ['left', 'right']) {
      const rows = genes.filter((gene) => gene.side === side)
      rows.slice(1).forEach((gene, index) => {
        expect(gene.pos - height / 2).toBeGreaterThan(rows[index].pos + height / 2)
      })
    }
    // Markers (44px) and year marks share the axis.
    const axis = [...genes, ...years].map(({ pos }) => pos).toSorted((a, b) => a - b)
    axis.slice(1).forEach((pos, index) => expect(pos - axis[index]).toBeGreaterThan(44))
    expect(axis[0]).toBeGreaterThan(0)
    expect(length).toBeGreaterThan(genes[4].pos + height / 2)
  })

  it('keeps events with the same date apart and in order', () => {
    const twins = [event('A', '2026-12'), event('B', '2026-12')].map((entry) => ({
      ...entry,
      slug: entry.title,
    }))
    const { genes, years } = layoutGenome(twins, () => 100)
    expect(genes[1].pos).toBeGreaterThan(genes[0].pos)
    expect(years.map(({ year }) => year)).toEqual(['2026'])
  })

  it('shortens older events, except the major ones', () => {
    expect([...compactEvents(events)]).toEqual(['c'])
  })

  it('marks the first event of each year, not the upcoming ones', () => {
    expect([...yearStarts(events)]).toEqual([
      ['a', '2026'],
      ['c', '2015'],
      ['d', '2011'],
    ])
  })

  it('runs depth from now to the oldest event and marks the latest past one', () => {
    const aged = withAge(events)
    expect(aged.slice(0, 2).map(({ depth }) => depth)).toEqual([0, 0])
    expect(aged[2].depth).toBeGreaterThan(0)
    expect(aged[4].depth).toBe(1)
    expect(aged.filter(({ latest }) => latest).map(({ slug }) => slug)).toEqual(['a'])
  })

  it('copes with a single event and with none', () => {
    expect(withAge([events[1]])[0].depth).toBe(0)
    expect(withAge([events[0]])[0].depth).toBe(0)
    expect(withAge([])).toEqual([])
    expect(layoutGenome([], () => 100).genes).toEqual([])
    expect(layoutGenome([events[3]], () => 20).genes[0].pos).toBeGreaterThan(44)
  })
})

describe('teaser', () => {
  it('keeps short text, prefers a sentence end, else cuts at a word', () => {
    expect(teaser('Short.', 20)).toBe('Short.')
    expect(teaser('One whole sentence. And another one.', 25)).toBe('One whole sentence.')
    expect(teaser('A long list, with many words in it', 14)).toBe('A long list…')
  })
})

describe('depth colour', () => {
  it('returns ramp tokens at the steps and mixes between them', () => {
    expect(depthColor(0)).toBe('var(--depth-1)')
    expect(depthColor(1)).toBe('var(--depth-5)')
    expect(depthColor(0.125)).toBe('color-mix(in oklab, var(--depth-2) 50%, var(--depth-1))')
  })
})
