import { feature, mesh } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import { angleBetween, ringCentre, type LatLng, type Position } from './geo.ts'
import { countryName, toAlpha3 } from './isoCodes.ts'
import { CountryRaster } from './raster.ts'

export type WorldTopology = Topology<{ countries: GeometryCollection<{ name: string }> }>

export interface CountryShape {
  /** Value of the country in the raster, from 1. */
  id: number
  /** Alpha-3 code; missing for shapes without one, such as Kosovo. */
  code?: string
  name: string
  polygons: Position[][][]
  /** Middle of the largest piece of land: camera target, badge and arc end. */
  centre: LatLng
  /** From the centre to the farthest border of that piece, in degrees. */
  radius: number
}

/** Country shapes from world-atlas, found by code, raster id or place. */
export class CountryIndex {
  readonly raster = new CountryRaster()
  readonly shapes: CountryShape[] = []
  /** Every border and coast line, each drawn once. */
  readonly borders: Position[][]
  private readonly byCode = new Map<string, CountryShape>()

  constructor(topology: WorldTopology) {
    const { countries } = topology.objects
    this.borders = mesh(topology, countries).coordinates
    for (const { id, properties, geometry } of feature(topology, countries).features) {
      const code = toAlpha3(id)
      const polygons =
        geometry.type === 'Polygon'
          ? [geometry.coordinates]
          : geometry.type === 'MultiPolygon'
            ? geometry.coordinates
            : []
      if (polygons.length === 0) continue
      const existing = code ? this.byCode.get(code) : undefined
      // A few countries come in two entries (Australia and its reefs): keep one shape.
      if (existing) this.extend(existing, polygons)
      else this.add(code, properties.name, polygons)
    }
    for (const shape of this.shapes) {
      for (const rings of shape.polygons) this.raster.fill(shape.id, rings)
    }
  }

  find(code: string) {
    return this.byCode.get(code)
  }

  byId(id: number): CountryShape | undefined {
    return this.shapes[id - 1]
  }

  private add(code: string | undefined, atlasName: string, polygons: Position[][][]) {
    const id = this.shapes.length + 1
    if (id > 255) throw new Error('More than 255 countries: the raster needs a wider number type.')
    const name = code ? countryName(code) : atlasName
    const shape: CountryShape = { id, code, name, polygons, ...locate(polygons) }
    this.shapes.push(shape)
    if (code) this.byCode.set(code, shape)
  }

  private extend(shape: CountryShape, polygons: Position[][][]) {
    shape.polygons = [...shape.polygons, ...polygons]
    Object.assign(shape, locate(shape.polygons))
  }
}

function locate(polygons: Position[][][]): Pick<CountryShape, 'centre' | 'radius'> {
  let best = { ...ringCentre(polygons[0][0]), ring: polygons[0][0] }
  for (const [ring] of polygons) {
    const candidate = ringCentre(ring)
    if (candidate.area > best.area) best = { ...candidate, ring }
  }
  const centre = { lat: best.lat, lng: best.lng }
  const radius = Math.max(...best.ring.map(([lng, lat]) => angleBetween(centre, { lat, lng })))
  return { centre, radius }
}
