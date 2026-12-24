import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  assignLanes,
  layoutGraph,
  type GraphMode,
} from '../src/components/pages/experience/graphLayout.ts'
import { buildPortfolio } from '../src/lib/content/buildPortfolio.ts'
import { slugify } from '../src/utils/slugify.ts'

const roles = [
  { slug: 'now', start: '2026-09' },
  { slug: 'dev', start: '2026-06', end: '2026-09' },
  { slug: 'intern', start: '2026-03', end: '2026-05' },
  { slug: 'teach', start: '2017', end: '2023' },
  { slug: 'cafe', start: '2015', end: '2020-03' },
]

describe('git graph lanes', () => {
  it('alternates sides around main when balanced', () => {
    expect(Object.fromEntries(assignLanes(roles, 'balanced'))).toEqual({
      cafe: -1,
      teach: 1,
      intern: -1,
      dev: 1,
      now: -1,
    })
  })

  it('keeps every lane right of main when stacked', () => {
    const lanes = assignLanes(roles, 'stacked')
    expect([...lanes.values()].every((lane) => lane > 0)).toBe(true)
    expect(lanes.get('teach')).not.toBe(lanes.get('cafe'))
  })

  it('crosses over when its side is busy, and adds a lane when both are', () => {
    const lanes = assignLanes(
      [
        { slug: 'a', start: '2020' },
        { slug: 'b', start: '2021', end: '2022' },
        { slug: 'c', start: '2023' },
        { slug: 'd', start: '2024' },
      ],
      'balanced',
    )
    expect(lanes.get('a')).toBe(-1)
    expect(lanes.get('b')).toBe(1)
    expect(lanes.get('c')).toBe(1)
    expect(Math.abs(lanes.get('d') ?? 0)).toBe(2)
  })
})

describe('git graph rows', () => {
  it('puts HEAD first, newest next, and a merge above a commit of the same date', () => {
    expect(layoutGraph(roles, 'balanced').rows.map((row) => row.key)).toEqual([
      'head',
      'merge-dev',
      'commit-now',
      'commit-dev',
      'merge-intern',
      'commit-intern',
      'merge-teach',
      'merge-cafe',
      'commit-teach',
      'commit-cafe',
    ])
  })

  it.each<GraphMode>(['balanced', 'stacked'])(
    'joins every branch from commit to end (%s)',
    (mode) => {
      const { rows } = layoutGraph(roles, mode)
      for (const role of roles) {
        const parts = rows.flatMap((row) =>
          row.rails.filter((rail) => rail.slug === role.slug).map((rail) => rail.part),
        )
        expect(parts[0]).toBe(role.end ? 'end' : 'open')
        expect(parts.at(-1)).toBe('start')
        expect(parts.slice(1, -1).every((part) => part === 'through')).toBe(true)
        const indexes = rows.flatMap((row, index) =>
          row.rails.some((rail) => rail.slug === role.slug) ? [index] : [],
        )
        expect(indexes.at(-1)! - indexes[0] + 1).toBe(indexes.length)
      }
    },
  )

  it.each<GraphMode>(['balanced', 'stacked'])(
    'never puts two branches on one lane (%s)',
    (mode) => {
      for (const row of layoutGraph(roles, mode).rows) {
        const lanes = row.rails.map((rail) => rail.lane)
        expect(new Set(lanes).size).toBe(lanes.length)
      }
    },
  )

  it('starts main at the oldest commit only and colours by age', () => {
    const { rows } = layoutGraph(roles, 'balanced')
    expect(rows.filter((row) => row.root).map((row) => row.key)).toEqual(['commit-cafe'])
    const depthOf = (slug: string) =>
      rows.flatMap((row) => row.rails).find((rail) => rail.slug === slug)?.depth
    expect(depthOf('now')).toBe(0)
    expect(depthOf('cafe')).toBe(1)
  })
})

describe('real experience', () => {
  const { experience } = buildPortfolio(
    readFileSync(new URL('../content/userdata.md', import.meta.url), 'utf8'),
  ).portfolio

  it('has unique role addresses and 2 to 4 highlights where given', () => {
    const slugs = experience.map((role) => slugify(role.title))
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const { highlights } of experience) {
      if (highlights.length) expect(highlights.length).toBeGreaterThanOrEqual(2)
      expect(highlights.length).toBeLessThanOrEqual(4)
    }
  })
})
