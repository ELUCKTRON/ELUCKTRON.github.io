import globe from 'virtual:content/globe'
import { describeMode } from '@/lib/globe/summary'

/** Modes of the globe page, in file order; the first one opens. */
export const globeModes = globe.modes.map((mode) => describeMode(mode, globe.home))

export const homeCode = globe.home.code

/** Every country any mode names, so switching modes only changes colours and heights. */
export const globeCodes = [
  ...new Set([homeCode, ...globe.modes.flatMap((mode) => mode.countries.map(({ code }) => code))]),
]
