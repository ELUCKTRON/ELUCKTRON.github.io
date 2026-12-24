import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  groupStages,
  layoutPipeline,
  wrapText,
} from '../src/components/detail/pipeline/pipelineLayout.ts'
import { placeObjects, scanScene } from '../src/components/ui/scan/scanScene.ts'
import { buildPortfolio } from '../src/lib/content/buildPortfolio.ts'
import { decodeCloud } from '../src/lib/pointcloud/reconstruction/format.ts'
import { Turntable } from '../src/lib/pointcloud/reconstruction/turntable.ts'
import {
  EMPTY_FILTERS,
  filterProjects,
  filtersFromParams,
  filtersToParams,
  groupProjects,
  isMain,
  isUnfiltered,
  tagsOf,
  toggleTag,
} from '../src/lib/models/projectFilters.ts'
import { splitLead, splitLeads } from '../src/utils/lead.ts'

const source = readFileSync(new URL('../content/userdata.md', import.meta.url), 'utf8')
const { portfolio } = buildPortfolio(source)

describe('project filters in the address', () => {
  it('survives a round trip', () => {
    const filters = { quick: 'video' as const, search: 'java ', tags: ['C#', 'Flow API'] }
    const address = filtersToParams(filters).toString()
    expect(filtersFromParams(new URLSearchParams(address))).toEqual(filters)
  })

  it('leaves the address empty without filters and ignores unknown values', () => {
    expect(filtersToParams(EMPTY_FILTERS).toString()).toBe('')
    expect(filtersFromParams(new URLSearchParams('show=nope'))).toEqual(EMPTY_FILTERS)
  })

  it('toggles tags whatever their case', () => {
    expect(toggleTag(['React'], 'react')).toEqual([])
    expect(toggleTag(['React'], 'PHP')).toEqual(['React', 'PHP'])
  })

  it('finds a technology by search', () => {
    const slugs = filterProjects(portfolio.projects, { ...EMPTY_FILTERS, search: 'laravel' }).map(
      (project) => project.slug,
    )
    expect(slugs.sort()).toEqual(['family-budget-tracker', 'learning-management-system'])
  })

  const search = (text: string) =>
    filterProjects(portfolio.projects, { ...EMPTY_FILTERS, search: text }).map(({ slug }) => slug)

  it('needs every word of a search, in any order, also from the short description', () => {
    expect(search('laravel react')).toEqual(['family-budget-tracker'])
    expect(search('  maze   JAVA ')).toEqual(['labyrinth'])
    expect(search('maze python')).toEqual([])
    expect(search('   ')).toHaveLength(portfolio.projects.length)
    expect(search('x'.repeat(5000))).toEqual([])
    expect(search('c++ (.*')).toEqual([])
  })

  it('knows when no filter is on', () => {
    expect(isUnfiltered(EMPTY_FILTERS)).toBe(true)
    expect(isUnfiltered({ ...EMPTY_FILTERS, search: '  ' })).toBe(true)
    expect(isUnfiltered({ ...EMPTY_FILTERS, quick: 'video' })).toBe(false)
    expect(isUnfiltered({ ...EMPTY_FILTERS, tags: ['C'] })).toBe(false)
  })
})

describe('order of the Projects page', () => {
  const all = filterProjects(portfolio.projects, EMPTY_FILTERS)

  it('puts projects with their own page before the small ones', () => {
    const firstSmall = all.findIndex((project) => !isMain(project))
    expect(firstSmall).toBeGreaterThan(0)
    expect(all.slice(firstSmall).some(isMain)).toBe(false)
  })

  it('leads with featured projects and those with a video, and folds away only the rest', () => {
    const [plain] = all.filter((project) => !isMain(project))
    const card = { ...plain, slug: 'card', featured: true, video: 'a.mp4' }
    const film = { ...plain, slug: 'film', video: 'a.mp4' }
    const { featured, main, small } = groupProjects([plain, film, card])
    expect([featured, main, small]).toEqual([[card], [film], [plain]])
    expect(Object.values(groupProjects(all)).flat()).toHaveLength(all.length)
  })

  it('gives every small project something to open', () => {
    for (const project of all.filter((project) => !isMain(project))) {
      expect(project.links.length, project.slug).toBeGreaterThan(0)
    }
  })

  it('lists a language once, also when the stack repeats it', () => {
    for (const project of all) expect(new Set(tagsOf(project)).size).toBe(tagsOf(project).length)
  })
})

describe('named facts', () => {
  it('splits a line into its name and its text', () => {
    expect(splitLead('Privacy: no video leaves.')).toEqual({
      lead: 'Privacy',
      text: 'No video leaves.',
    })
    expect(splitLead('One `docker: up` starts it.')).toBeUndefined()
    expect(splitLead('A full sentence. Then: more.')).toBeUndefined()
    expect(splitLeads(['A: one', 'no name here'])).toBeUndefined()
  })

  it('gives every page with facts to scan a name for each of them', () => {
    const lists = [
      ...portfolio.projects.flatMap((project) => [project.built, project.howItWorks]),
      ...portfolio.hackathons.map((hackathon) => hackathon.myPart),
    ]
    for (const list of lists) expect(splitLeads(list), list[0]).toBeDefined()
  })
})

describe('diagrams', () => {
  const drawn = [...portfolio.projects, ...portfolio.hackathons].filter(
    (item) => item.pipeline.length > 0,
  )

  it('stay readable: three or four steps, short names, text that fits its box', () => {
    expect(drawn.length).toBeGreaterThan(0)
    for (const { slug, pipeline } of drawn) {
      expect(pipeline.length, slug).toBeGreaterThanOrEqual(3)
      expect(pipeline.length, slug).toBeLessThanOrEqual(4)
      for (const step of pipeline) {
        // A longer stage name would run into the arrow on small phones.
        expect(step.stage.length, step.stage).toBeLessThanOrEqual(16)
        expect(step.title.length, step.title).toBeLessThanOrEqual(20)
        expect(wrapText(step.detail, 25).length, step.detail).toBeLessThanOrEqual(4)
      }
    }
  })
})

describe('FridgeMate pipeline', () => {
  const fridgemate = portfolio.hackathons.find((hackathon) => hackathon.slug === 'fridgemate')!

  it('has two on-device stages, then what leaves the device', () => {
    const stages = groupStages(fridgemate.pipeline).map((group) => group.label)
    expect(stages).toEqual(['Door open', 'Door closed', 'Sent out'])
  })

  it('says that nothing has been built', () => {
    expect(fridgemate.pipelineNote).toMatch(/no device has\s+been built/)
  })

  it('rejects a step with a missing part', () => {
    expect(() =>
      buildPortfolio(source.replace('- Door open | Track the motion |', '- Track the motion |')),
    ).toThrow(/stage \| title \| detail/)
  })

  it.each(['horizontal', 'vertical', 'narrow'] as const)(
    'keeps every %s box inside the drawing',
    (way) => {
      const layout = layoutPipeline(fridgemate.pipeline, way)
      expect(layout.arrows).toHaveLength(fridgemate.pipeline.length - 1)
      for (const node of layout.nodes) {
        expect(node.x + layout.nodeWidth).toBeLessThanOrEqual(layout.width)
        expect(node.y + layout.nodeHeight).toBeLessThanOrEqual(layout.height)
      }
    },
  )

  it('wraps text between words without losing any', () => {
    const lines = wrapText('one two three four', 9)
    expect(lines).toEqual(['one two', 'three', 'four'])
  })
})

describe('drawn covers', () => {
  it('gives a project the same scene every time and others a different one', () => {
    const scene = (seed: string) => scanScene(placeObjects(seed))
    expect(scene('blupest')).toEqual(scene('blupest'))
    expect(scene('blupest').frame).not.toBe(scene('process-simulation-ipc').frame)
  })

  it('stays inside the drawing area', () => {
    for (const { slug } of portfolio.projects) {
      const { layers, frame } = scanScene(placeObjects(slug))
      for (const [, y] of `${layers.join('')}${frame}`.matchAll(/M-?\d+ (-?\d+)/g)) {
        expect(Number(y)).toBeGreaterThan(200)
        expect(Number(y)).toBeLessThanOrEqual(1000)
      }
    }
  })

  it('draws bare ground when there is nothing to detect', () => {
    expect(scanScene([]).frame).toBe('')
  })
})

const isWebp = (file: Buffer) => file.toString('latin1', 8, 12) === 'WEBP'

/** Width / height from the header of a JPEG or PNG. */
function shapeOf(file: Buffer) {
  if (file.readUInt32BE(0) === 0x89504e47) return file.readUInt32BE(16) / file.readUInt32BE(20)
  if (isWebp(file)) {
    // A plain WebP picture ("VP8 "): 14 bits each, after the frame's start code.
    expect(file.toString('latin1', 12, 16)).toBe('VP8 ')
    return (file.readUInt16LE(26) & 0x3fff) / (file.readUInt16LE(28) & 0x3fff)
  }
  let at = 2
  while (file[at + 1] < 0xc0 || file[at + 1] > 0xc2) at += 2 + file.readUInt16BE(at + 2)
  return file.readUInt16BE(at + 7) / file.readUInt16BE(at + 5)
}

const asset = (path: string) => new URL(`../public/assets/${path}`, import.meta.url)

describe('project images', () => {
  it('are shown whole on the large cards', () => {
    for (const project of portfolio.projects) {
      if (!project.featured || !project.image || !existsSync(asset(project.image))) continue
      const [width, height] = (project.imageRatio ?? '16/10').split('/').map(Number)
      const real = shapeOf(readFileSync(asset(project.image)))
      expect(Math.abs(real / (width / height) - 1), project.slug).toBeLessThan(0.03)
    }
  })
})

describe('reconstructed scenes', () => {
  const scenes = portfolio.projects.flatMap((project) => project.clouds)
  const read = (path: string) => {
    const bytes = readFileSync(asset(path))
    return decodeCloud(new Uint8Array(bytes).buffer)
  }

  it('have the number of points their caption says', () => {
    expect(scenes).toHaveLength(2)
    for (const scene of scenes) {
      const cloud = read(scene.cloud)
      expect(scene.caption).toContain(`${cloud.count.toLocaleString('en')} points`)
      expect(cloud.near).toBeLessThan(cloud.far)
    }
  })

  it('publish no photo metadata: phone photos hold GPS positions', () => {
    for (const path of scenes.flatMap((scene) => [scene.photo, scene.drawing])) {
      const file = readFileSync(asset(path))
      expect(file.includes('Exif'), path).toBe(false)
      if (isWebp(file)) {
        // "VP8 " holds pixels only; EXIF and XMP need the extended format, "VP8X".
        expect(file.toString('latin1', 12, 16), path).toBe('VP8 ')
        expect(file.readUInt32LE(16) + 20, path).toBeGreaterThanOrEqual(file.length - 1)
        continue
      }
      for (let at = 2; file[at + 1] !== 0xda; at += 2 + file.readUInt16BE(at + 2)) {
        expect([0xe1, 0xed], path).not.toContain(file[at + 1])
      }
    }
  })

  it('rejects a broken file', () => {
    expect(() => decodeCloud(new ArrayBuffer(8))).toThrow(/Not a .cloud/)
  })
})

describe('turning a cloud', () => {
  const settle = (table: Turntable, seconds: number) => {
    for (let i = 0; i < seconds * 60; i++) table.step(1 / 60)
    return table.pose([0, 0, 2])
  }

  it('starts at the view of the photo and follows the hand', () => {
    const table = new Turntable(true)
    expect(table.pose([0, 0, 2]).yaw).toBe(0)
    table.turn(1, 0)
    expect(settle(table, 1).yaw).toBeCloseTo(1, 2)
  })

  it('does not move by itself with reduced motion', () => {
    const table = new Turntable(false)
    expect(settle(table, 10).yaw).toBe(0)
    table.turn(0.5, 0)
    expect(table.pose([0, 0, 2]).yaw).toBe(0.5)
  })

  it('never tilts over the top', () => {
    const table = new Turntable(false)
    table.turn(0, 9)
    expect(table.pose([0, 0, 2]).pitch).toBeLessThan(Math.PI / 2)
  })
})
