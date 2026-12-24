import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { stepPath, STRAND } from '../src/components/pages/home/network/phoneLayout.ts'
import { robotAnchor } from '../src/components/pages/home/network/robot/robotShape.ts'
import { buildPortfolio } from '../src/lib/content/buildPortfolio.ts'
import { spread } from '../src/utils/spread.ts'
import { Network } from '../src/lib/models/network.ts'
import { NetworkSelection } from '../src/lib/models/networkSelection.ts'

const real = readFileSync(new URL('../content/userdata.md', import.meta.url), 'utf8')
const nodes = buildPortfolio(real).portfolio.network
const network = new Network(nodes)

describe('the "How I got here" network', () => {
  it('leads every node to the goal, and starts every path at something I did', () => {
    const goal = network.goal!.title
    for (const { title } of nodes) {
      expect(network.connects(title, goal), title).toBe(true)
      expect(
        network.layers[0].some((start) => network.connects(title, start.title)),
        title,
      ).toBe(true)
    }
  })

  it('gives every need a part of the robot and at least one thing I learned', () => {
    const anchors = network.needs.map(({ glyph }) => robotAnchor(glyph).join())
    expect(new Set(anchors).size).toBe(network.needs.length)
    for (const { title } of network.needs) expect(network.feeders(title), title).not.toHaveLength(0)
  })

  it('colours a node by its need, and leaves shared nodes neutral', () => {
    network.needs.forEach(({ title }, index) => expect(network.tone(title)).toBe(index))
    for (const { title } of network.layers[1]) expect(network.tone(title), title).toBeDefined()
    expect(network.tone(network.goal!.title)).toBeUndefined()
  })

  it('draws no crossing lines', () => {
    const place = new Map(
      network.layers.flatMap((layer) => layer.map((node, i) => [node.title, i])),
    )
    const layerOf = new Map(nodes.map(({ title, layer }) => [title, layer]))
    for (const a of network.edges) {
      for (const b of network.edges) {
        if (layerOf.get(a.from) !== layerOf.get(b.from)) continue
        const crossing =
          place.get(a.from)! < place.get(b.from)! && place.get(a.to)! > place.get(b.to)!
        expect(crossing, `${a.from} -> ${a.to} crosses ${b.from} -> ${b.to}`).toBe(false)
      }
    }
  })

  it('draws a line to every node on a phone, also to a third one behind a need', () => {
    for (const from of [0, 1, 2, 3]) {
      for (const to of [0, 1, 2, 3]) {
        const path = stepPath(STRAND.tile(from), STRAND.tile(to), STRAND.height)
        expect(path).not.toMatch(/NaN|undefined/)
      }
    }
  })

  it('keeps needs apart when they have the same middle, inside the picture', () => {
    expect(spread([100, 300], 56, 536)).toEqual([100, 300])
    expect(spread([200, 200, 150], 56, 536)).toEqual([200, 256, 312])
    expect(spread([480, 500, 520], 56, 536)).toEqual([396, 452, 508])
  })

  it('says something of its own in every text', () => {
    expect(new Set(nodes.map(({ detail }) => detail)).size).toBe(nodes.length)
    for (const { title, detail } of nodes) expect(detail.length, title).toBeGreaterThan(80)
  })
})

describe('selecting a node', () => {
  const [first, second, third] = nodes.map(({ title }) => title)

  it('follows the mouse until a click keeps a node, and again after a second click', () => {
    const selection = new NetworkSelection(network, first)
    selection.preview(second)
    expect(selection.current()).toBe(second)
    selection.pin(second)
    selection.preview(third)
    expect(selection.current()).toBe(second)
    selection.pin(second)
    selection.preview(third)
    expect(selection.current()).toBe(third)
  })

  it('moves the pin to another clicked node', () => {
    const selection = new NetworkSelection(network, first)
    selection.pin(second)
    selection.pin(third)
    selection.preview(first)
    expect(selection.current()).toBe(third)
  })
})
