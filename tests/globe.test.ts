import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CameraRig, DISTANCE } from '../src/lib/globe/CameraRig.ts'
import { CountryIndex, type WorldTopology } from '../src/lib/globe/countryIndex.ts'
import { CountryStates } from '../src/lib/globe/CountryStates.ts'
import {
  angleBetween,
  arcPoints,
  densify,
  shortestTurn,
  toLatLng,
  toVector,
} from '../src/lib/globe/geo.ts'
import { countryName, isoCountries, toAlpha3, toNumeric } from '../src/lib/globe/isoCodes.ts'
import { LENS_RADIUS, limbRadius, rimPresence, throughLens } from '../src/lib/globe/lens.ts'
import { frameSize, placeTip } from '../src/lib/globe/overlayLayout.ts'
import { scanDots } from '../src/lib/globe/raster.ts'
import { describeMode, totalLabel } from '../src/lib/globe/summary.ts'
import { findCopyViolations } from '../src/lib/content/copyRules.ts'
import { GlobeSchema } from '../src/lib/content/sources/globe.ts'

const json = (path: string): unknown =>
  JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'))

const coarse = new CountryIndex(
  json('node_modules/world-atlas/countries-110m.json') as WorldTopology,
)
const fineTopology = json('node_modules/world-atlas/countries-50m.json') as WorldTopology
const fine = new CountryIndex(fineTopology)
const data = GlobeSchema.parse(json('content/globe.json'))

const minimal = (country: object, home = 'HUN') => ({
  home: { code: home, label: 'Home' },
  modes: [
    {
      key: 'visited',
      label: 'Visited',
      description: 'Places.',
      statuses: [{ key: 'visited', label: 'Visited', color: '#34d399' }],
      countries: [country],
    },
  ],
})

describe('country codes', () => {
  it('maps alpha-3 to the numeric id of world-atlas and back', () => {
    expect(['HUN', 'IRN', 'TUR', 'ITA', 'AUT'].map(toNumeric)).toEqual([
      '348',
      '364',
      '792',
      '380',
      '040',
    ])
    expect(toAlpha3('040')).toBe('AUT')
    expect(toAlpha3(40)).toBe('AUT')
    expect(toAlpha3(undefined)).toBeUndefined()
  })

  it('knows exactly the countries the detailed map can draw', () => {
    const drawn = fineTopology.objects.countries.geometries.flatMap(({ id }) => id ?? [])
    expect(isoCountries.map(({ numeric }) => numeric).sort()).toEqual([...new Set(drawn)].sort())
    expect(new Set(isoCountries.map(({ alpha2 }) => alpha2)).size).toBe(isoCountries.length)
    expect(isoCountries.filter(({ alpha3 }) => !fine.find(alpha3))).toEqual([])
  })

  it('fails clearly on an unknown code', () => {
    expect(() => toNumeric('XXX')).toThrow('unknown country code "XXX"')
    expect(() => countryName('HU')).toThrow('unknown country code "HU"')
    const bad = GlobeSchema.safeParse(minimal({ code: 'XXX', status: 'visited' }))
    expect(bad.error?.message).toContain('unknown country code \\"XXX\\"')
    expect(GlobeSchema.safeParse(minimal({ code: 'ITA', status: 'visited' }, 'HU')).success).toBe(
      false,
    )
  })
})

describe('globe data', () => {
  it('follows the copy rules and never holds names', () => {
    expect(findCopyViolations(data)).toEqual([])
    const extra = GlobeSchema.safeParse(minimal({ code: 'ITA', status: 'visited', name: 'A' }))
    expect(extra.success).toBe(false)
  })

  it('refuses two statuses with one key, which would count their countries twice', () => {
    const { home, modes } = minimal({ code: 'ITA', status: 'visited' })
    const statuses = [...modes[0].statuses, ...modes[0].statuses]
    expect(GlobeSchema.safeParse({ home, modes: [{ ...modes[0], statuses }] }).success).toBe(false)
  })

  it('counts per status and sorts by name', () => {
    const visited = describeMode(data.modes[0], data.home)
    expect(visited.groups.map(({ countries }) => countries.length)).toEqual([
      ...data.modes[0].statuses.map(
        ({ key }) => data.modes[0].countries.filter(({ status }) => status === key).length,
      ),
    ])
    expect(visited.home).toBeUndefined()
    const names = visited.groups[0].countries.map(({ name }) => name)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')))
  })

  it('adds up people and starts arcs at home', () => {
    const mode = GlobeSchema.parse({
      ...minimal({ code: 'ITA', status: 'visited', count: 2 }),
    }).modes[0]
    const view = describeMode({ ...mode, arcsFromHome: true }, data.home)
    expect(totalLabel(view.countries)).toBe('1 country, 2 people')
    expect(view.home).toEqual({ code: 'HUN', name: 'Hungary', label: 'Home' })
  })
})

describe('texts of a mode', () => {
  const visited = (countries: { code: string; status: string }[]) =>
    describeMode({ ...data.modes[0], countries }, data.home).description

  it('only promises what the data has', () => {
    const been = { code: 'ITA', status: 'visited' }
    const next = { code: 'SWE', status: 'next' }
    const wish = { code: 'JPN', status: 'wishlist' }
    expect(visited([been])).toBe('Countries I have been to.')
    expect(visited([been, next])).toBe("Countries I have been to and where I'm moving next.")
    expect(visited([wish, been])).toBe('Countries I have been to and the ones I want to see.')
    expect(visited([been, next, wish])).toBe(
      "Countries I have been to, where I'm moving next, and the ones I want to see.",
    )
  })

  it('reads as a sentence with counts', () => {
    const connections = describeMode(data.modes[1], data.home)
    expect(totalLabel(connections.countries)).toMatch(/^\d+ countries, \d+ people$/)
    expect(totalLabel(describeMode(data.modes[0], data.home).groups[0].countries)).toMatch(
      /^\d+ countries$/,
    )
  })
})

describe('stories', () => {
  const { stories } = describeMode(data.modes[0], data.home)

  it('follow the order of the file and take the colour of their status', () => {
    const inFile = data.modes[0].countries.filter(({ story }) => story).map(({ code }) => code)
    expect(stories.map(({ code }) => code)).toEqual(inFile)
    for (const { code, color } of stories) {
      const { status } = data.modes[0].countries.find((country) => country.code === code)!
      expect(color).toBe(data.modes[0].statuses.find(({ key }) => key === status)!.color)
    }
  })

  it('link to pages that exist', () => {
    const text = readFileSync(new URL('../content/userdata.md', import.meta.url), 'utf8')
    const values = (key: string) => [...text.matchAll(new RegExp(`^- ${key}: (\\S+)`, 'gm'))]
    const pages = values('key').map(([, key]) => `/${key}`)
    const slugs = values('slug').map(([, slug]) => slug)
    for (const { to } of stories.flatMap(({ links }) => links)) {
      const [, page, slug] = to.split('/')
      if (slug) expect(['hackathons', 'projects', 'news']).toContain(page)
      expect(slug ? slugs : pages).toContain(slug ?? to)
    }
  })

  it('are optional: a country needs only its code and status', () => {
    expect(GlobeSchema.safeParse(minimal({ code: 'ITA', status: 'visited' })).success).toBe(true)
  })
})

describe('map', () => {
  const cities = {
    HUN: { lat: 47.5, lng: 19.04 },
    IRN: { lat: 35.7, lng: 51.4 },
    TUR: { lat: 39.93, lng: 32.86 },
    ITA: { lat: 41.9, lng: 12.5 },
    AUT: { lat: 48.2, lng: 16.37 },
    USA: { lat: 39.7, lng: -105 },
    AUS: { lat: -25, lng: 134 },
  }

  it.each(Object.entries(cities))('finds %s under a city inside it', (code, place) => {
    expect(coarse.byId(coarse.raster.at(place))?.code).toBe(code)
    expect(fine.byId(fine.raster.at(place))?.code).toBe(code)
  })

  it('knows the sea and holes in countries', () => {
    expect(coarse.raster.at({ lat: 0, lng: -30 })).toBe(0)
    expect(coarse.byId(coarse.raster.at({ lat: -29.5, lng: 28.2 }))?.code).toBe('LSO')
  })

  it('centres on the mainland and keeps tiny countries in the detailed map', () => {
    expect(angleBetween(coarse.find('FRA')!.centre, { lat: 46.5, lng: 2.5 })).toBeLessThan(2)
    expect(coarse.find('MLT')).toBeUndefined()
    expect(fine.find('MLT')?.radius).toBeLessThan(1)
  })

  it('places dots only on land, and more of them on a finer grid', () => {
    const only = new Set([coarse.find('AUT')!.id])
    const [wide, close] = [1.05, 0.55].map((step) => scanDots(coarse.raster, step, only))
    expect(close.length).toBeGreaterThan(wide.length * 2)
    expect(scanDots(coarse.raster, 5).every(({ id }) => id > 0)).toBe(true)
  })
})

describe('sphere maths', () => {
  it('converts both ways', () => {
    const place = toLatLng(toVector({ lat: 47, lng: -120 }, 3))
    expect(place.lat).toBeCloseTo(47)
    expect(place.lng).toBeCloseTo(-120)
  })

  it('turns the short way over the date line', () => {
    expect(shortestTurn(170, -170)).toBe(20)
    expect(shortestTurn(-170, 170)).toBe(-20)
    expect(shortestTurn(730, 15)).toBe(5)
  })

  it('splits long edges and lifts arcs between their ends', () => {
    expect(
      densify(
        [
          [0, 0],
          [10, 0],
        ],
        2,
      ),
    ).toHaveLength(6)
    const arc = arcPoints({ lat: 47, lng: 19 }, { lat: 32, lng: 54 }, 0.2, 0.03)
    const radii = arc.map((point) => Math.hypot(...point))
    expect(radii[0]).toBeCloseTo(1.03)
    expect(Math.max(...radii)).toBeCloseTo(1.23)
  })
})

describe('camera', () => {
  const run = (rig: CameraRig, limit = 600) => {
    let frames = 0
    while (rig.step(1 / 60) && frames < limit) frames++
    return frames
  }

  it('flies to a country and comes to rest there', () => {
    const rig = new CameraRig({ lat: 0, lng: 170 })
    rig.flyTo({ lat: 40, lng: -170 }, 2.2)
    expect(run(rig)).toBeLessThan(120)
    expect([rig.lat, rig.lng, rig.distance].map(Math.round)).toEqual([40, 190, 2])
  })

  it('still reaches the country when zoomed on the way, without a jump', () => {
    const rig = new CameraRig({ lat: 0, lng: 0 })
    rig.flyTo({ lat: 40, lng: 60 }, 3)
    for (let i = 0; i < 30; i++) rig.step(1 / 60)
    const before = rig.distance
    rig.zoom(0.7)
    rig.step(1 / 60)
    expect(Math.abs(rig.distance - before)).toBeLessThan(0.05)
    run(rig)
    expect([rig.lat, rig.lng].map(Math.round)).toEqual([40, 60])
    expect(rig.distance).toBeCloseTo(2.4)
  })

  it('jumps when motion is reduced', () => {
    const rig = new CameraRig({ lat: 0, lng: 0 })
    rig.instant = true
    rig.flyTo({ lat: 40, lng: 20 }, 2.2)
    expect([rig.lat, rig.lng, rig.distance]).toEqual([40, 20, 2.2])
    rig.zoom(0.01)
    expect(rig.distance).toBe(DISTANCE.min)
    expect(rig.step(0.016)).toBe(false)
  })

  it('coasts after a drag, then stops, inside its limits', () => {
    const rig = new CameraRig({ lat: 0, lng: 0 })
    rig.drag(5, 200, 0.016)
    const { lng } = rig
    expect(run(rig)).toBeLessThan(600)
    expect(rig.lng).toBeGreaterThan(lng)
    expect(rig.lat).toBeLessThanOrEqual(82)
  })

  /** Gives the globe a push of `speed` degrees per second. */
  const flick = (rig: CameraRig, speed: number) => {
    rig.grab()
    for (let i = 0; i < 12; i++) rig.drag(speed / 60, 0, 1 / 60)
    rig.release()
  }

  it('spins longer the harder it is flicked, and always slows down', () => {
    const [soft, hard] = [60, 600].map((speed) => {
      const rig = new CameraRig({ lat: 0, lng: 0 })
      flick(rig, speed)
      return { frames: run(rig, 3000), turned: rig.lng }
    })
    expect(soft.frames).toBeLessThan(hard.frames)
    expect(hard.frames).toBeLessThan(60 * 15)
    expect(hard.turned).toBeGreaterThan(soft.turned * 4)
  })

  it('adds up quick flicks and stops when caught', () => {
    const rig = new CameraRig({ lat: 0, lng: 0 })
    flick(rig, 300)
    const once = rig.speed
    flick(rig, 300)
    expect(rig.speed).toBeGreaterThan(once * 1.5)
    rig.grab()
    rig.release(Infinity)
    expect(rig.speed).toBe(0)
  })

  it('forgets the caught speed when it is held, also without a drift', () => {
    const rig = new CameraRig({ lat: 0, lng: 0 })
    flick(rig, 900)
    rig.grab()
    // The frame loop runs only while `step` says so.
    run(rig, 180)
    for (let i = 0; i < 12; i++) rig.drag(1, 0, 1 / 60)
    rig.release()
    expect(rig.speed).toBeLessThan(65)
  })

  it('pushes less the longer the hand rested before letting go', () => {
    const speedAfter = (rested: number) => {
      const rig = new CameraRig({ lat: 0, lng: 0 })
      rig.grab()
      for (let i = 0; i < 12; i++) rig.drag(5, 0, 1 / 60)
      rig.release(rested)
      return rig.speed
    }
    expect(speedAfter(0.016)).toBeCloseTo(speedAfter(0))
    expect(speedAfter(0.05)).toBeLessThan(speedAfter(0) * 0.6)
    expect(speedAfter(0.1)).toBe(0)
  })

  it('gives the same push at 60 and 120 events a second', () => {
    const [slow, fast] = [60, 120].map((rate) => {
      const rig = new CameraRig({ lat: 0, lng: 0 })
      rig.grab()
      for (let i = 0; i < rate / 10; i++) rig.drag(300 / rate, 0, 1 / rate)
      rig.release()
      return rig.speed
    })
    expect(Math.abs(slow - fast)).toBeLessThan(5)
  })

  it('stops a spin, a flight and a zoom on halt', () => {
    const rig = new CameraRig({ lat: 0, lng: 0 })
    rig.flyTo({ lat: 40, lng: 120 }, 2.2)
    for (let i = 0; i < 30; i++) rig.step(1 / 60)
    rig.halt()
    const { lng } = rig
    run(rig)
    expect(rig.lng).toBe(lng)
    expect(rig.distance).toBeLessThanOrEqual(DISTANCE.max + 0.001)
    flick(rig, 300)
    rig.halt()
    expect([rig.speed, rig.step(1 / 60)]).toEqual([0, false])
  })

  it('ignores a flick when motion is reduced, and does not save it up', () => {
    const rig = new CameraRig({ lat: 0, lng: 0 })
    rig.instant = true
    flick(rig, 600)
    expect(rig.speed).toBe(0)
    rig.instant = false
    const { lng } = rig
    run(rig)
    expect(rig.lng).toBe(lng)
  })

  it('runs on into a flight instead of stopping dead, and never jumps', () => {
    const rig = new CameraRig({ lat: 0, lng: 0 })
    flick(rig, 300)
    const start = rig.lng
    rig.flyTo({ lat: 40, lng: start - 20 }, 2.2)
    let [last, most] = [rig.lng, 0]
    for (let i = 0; i < 100; i++) {
      rig.step(1 / 60)
      if (i === 0) expect(rig.lng - last).toBeGreaterThan(2)
      most = Math.max(most, Math.abs(rig.lng - last))
      last = rig.lng
    }
    expect(most).toBeLessThan(16)
    expect(Math.cos(((rig.lng - start + 20) * Math.PI) / 180)).toBeCloseTo(1)
  })

  it('rights itself after being left at a pole', () => {
    const rig = new CameraRig({ lat: 0, lng: 0 })
    rig.drifting = true
    rig.grab()
    for (let i = 0; i < 20; i++) rig.drag(0, 10, 1 / 60)
    expect(rig.lat).toBe(82)
    rig.release()
    run(rig, 1200)
    expect(rig.lat).toBeLessThan(52)
    expect(rig.lat).toBeGreaterThan(45)
  })

  it('drifts on in the direction it was sent, but not away from a chosen country', () => {
    const rig = new CameraRig({ lat: 0, lng: 0 })
    rig.drifting = true
    flick(rig, -200)
    run(rig, 1800)
    expect(rig.speed).toBeCloseTo(4, 1)
    const { lng } = rig
    rig.step(1)
    expect(rig.lng).toBeLessThan(lng)
    rig.flyTo({ lat: 40, lng: 20 }, 2.2)
    run(rig, 600)
    const rested = rig.lng
    rig.step(1)
    expect(rig.lng).toBe(rested)
  })

  it('knows when it cannot zoom any further', () => {
    const rig = new CameraRig({ lat: 0, lng: 0 })
    expect(rig.canZoom(1.2)).toBe(false)
    expect(rig.canZoom(0.8)).toBe(true)
  })
})

describe('round window', () => {
  const at = (code: string) => coarse.find(code)!.centre
  const over = (code: string, distance: number) => ({ ...at(code), distance })

  it('puts the camera target in the middle, east to the right and north up', () => {
    const camera = { lat: 40, lng: 20, distance: 3 }
    const middle = throughLens({ lat: 40, lng: 20 }, camera)
    expect(Math.hypot(middle.x, middle.y)).toBeCloseTo(0)
    expect(middle.presence).toBe(1)
    expect(throughLens({ lat: 40, lng: 25 }, camera).x).toBeGreaterThan(0)
    expect(throughLens({ lat: 45, lng: 20 }, camera).y).toBeGreaterThan(0)
  })

  it.each([2.2, 2.6])('hides the badge of Iran when zoomed in on Italy, from %f', (distance) => {
    const iran = throughLens(at('IRN'), over('ITA', distance), 1.045)
    expect(Math.hypot(iran.x, iran.y)).toBeGreaterThan(LENS_RADIUS - 0.06)
    expect(iran.presence).toBe(0)
    expect(throughLens(at('AUT'), over('ITA', distance), 1.045).presence).toBe(1)
  })

  it('shows Iran again from afar and never what is behind the globe', () => {
    expect(throughLens(at('IRN'), over('HUN', DISTANCE.max), 1.045).presence).toBeGreaterThan(0.9)
    expect(throughLens({ lat: -42, lng: -167 }, over('ITA', DISTANCE.max)).presence).toBe(0)
    // On the horizon itself.
    const edge = (Math.acos(1 / DISTANCE.max) * 180) / Math.PI
    expect(
      throughLens({ lat: 0, lng: edge }, { lat: 0, lng: 0, distance: DISTANCE.max }).presence,
    ).toBe(0)
  })

  it('always has an edge: the globe itself, or the rim once the window crops it', () => {
    expect(rimPresence(DISTANCE.max)).toBe(0)
    expect(rimPresence(2.2)).toBe(1)
    for (let distance: number = DISTANCE.min; distance <= DISTANCE.max; distance += 0.05) {
      if (limbRadius(distance) > LENS_RADIUS) expect(rimPresence(distance)).toBeGreaterThan(0.5)
    }
  })
})

describe('tooltip', () => {
  const tip = { width: 150, height: 58 }

  it.each([
    ['a phone', 288, 0.5, 0.5],
    ['the middle', 640, 0.5, 0.5],
    ['the top', 640, 0.5, 0.12],
    ['the right', 640, 0.9, 0.5],
    ['a phone, off centre', 288, 0.7, 0.3],
  ])('stays outside the frame and inside the stage: %s', (_, size, x, y) => {
    const stage = { width: size, height: size }
    const clear = frameSize(400, stage) / 2
    const anchor = { x: x * size, y: y * size, clear }
    const { left, top } = placeTip(tip, anchor, stage)
    const beside = left >= anchor.x + clear || left + tip.width <= anchor.x - clear
    const outside = top >= anchor.y + clear || top + tip.height <= anchor.y - clear
    expect(beside || outside).toBe(true)
    expect(Math.min(left, top)).toBeGreaterThanOrEqual(0)
    expect(Math.max(left + tip.width, top + tip.height)).toBeLessThanOrEqual(size)
  })
})

describe('country states', () => {
  it('fades out in its own colour and settles', () => {
    const states = new CountryStates()
    states.show(new Map([[3, { color: [0, 1, 0], altitude: 0.03 }]]))
    states.settle()
    expect(states.altitude(3)).toBeCloseTo(0.03)
    states.show(new Map())
    states.step(0.016)
    states.step(0.016)
    states.step(0.1)
    expect([...states.data.slice(12, 15)]).toEqual([0, 1, 0])
    expect(states.data[15]).toBeLessThan(1)
    let steps = 0
    while (states.step(1 / 60) && steps < 500) steps++
    expect(steps).toBeLessThan(200)
    expect(states.altitude(3)).toBe(0)
  })
})
