import coarseUrl from 'world-atlas/countries-110m.json?url'
import fineUrl from 'world-atlas/countries-50m.json?url'
import { CountryIndex, type WorldTopology } from './countryIndex.ts'

async function load(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`Map data: ${response.status}`)
  return new CountryIndex((await response.json()) as WorldTopology)
}

/**
 * Map shapes from this site's own files. The small file (39 kB gzipped) leaves out tiny countries, so
 * the detailed one (236 kB) is loaded only when the data names one of those, such as Malta.
 */
export async function loadCountries(codes: readonly string[], signal: AbortSignal) {
  const coarse = await load(coarseUrl, signal)
  return codes.every((code) => coarse.find(code)) ? coarse : load(fineUrl, signal)
}
