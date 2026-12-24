import type { GlobeData, GlobeMode, GlobeStory } from '../content/sources/globe.ts'
import { countryName } from './isoCodes.ts'

export interface CountryEntry {
  code: string
  name: string
  status: string
  color: string
  count?: number
  note?: string
  story?: GlobeStory
}

/** A country with a story: a card beside the globe. */
export interface StoryStop extends GlobeStory {
  code: string
  color: string
}

export interface StatusGroup {
  key: string
  label: string
  color: string
  countries: CountryEntry[]
}

/** One mode, ready to draw: names filled in, countries sorted and grouped by status. */
export interface GlobeModeView {
  key: string
  label: string
  description: string
  groups: StatusGroup[]
  countries: CountryEntry[]
  /** In file order, so the file tells the story. */
  stories: StoryStop[]
  /** Set when the mode draws arcs from home. */
  home?: { code: string; name: string; label: string }
}

export function describeMode(mode: GlobeMode, home: GlobeData['home']): GlobeModeView {
  const groups = mode.statuses.map(({ key, label, color }) => ({
    key,
    label,
    color,
    countries: mode.countries
      .filter((country) => country.status === key)
      .map(({ code, count, note, story }) => ({
        code,
        name: countryName(code),
        status: label,
        color,
        count,
        note,
        story,
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'en')),
  }))
  const countries = groups.flatMap((group) => group.countries)
  const colors = new Map(mode.statuses.map(({ key, color }) => [key, color]))
  return {
    key: mode.key,
    label: mode.label,
    description: describe(mode),
    groups,
    countries,
    stories: mode.countries.flatMap(({ code, status, story }) =>
      story ? [{ ...story, code, color: colors.get(status)! }] : [],
    ),
    home: mode.arcsFromHome ? { ...home, name: countryName(home.code) } : undefined,
  }
}

/** The description names only what the data has: a status adds its words with its first country. */
function describe({ description, statuses, countries }: GlobeMode) {
  const used = new Set(countries.map(({ status }) => status))
  const added = statuses.flatMap(({ key, adds }) => (adds && used.has(key) ? [adds] : []))
  if (added.length === 0) return description
  const parts = [description.replace(/\.$/, ''), ...added]
  const last = parts.pop()
  return `${parts.join(', ')}${parts.length > 1 ? ',' : ''} and ${last}.`
}

export function peopleLabel(count: number) {
  return count === 1 ? '1 person' : `${count} people`
}

/** "11 countries, 44 people"; people only where they are counted. */
export function totalLabel(countries: readonly CountryEntry[]) {
  const people = countries.reduce((sum, { count }) => sum + (count ?? 0), 0)
  const total = countries.length === 1 ? '1 country' : `${countries.length} countries`
  return people > 0 ? `${total}, ${peopleLabel(people)}` : total
}
