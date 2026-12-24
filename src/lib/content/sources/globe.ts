import { z } from 'zod'
import { isKnownCode, unknownCodeMessage } from '../../globe/isoCodes.ts'
import { readJson } from './readJson.ts'
import type { ContentSource } from './types.ts'

const text = z.string().trim().min(1)
const key = z.string().regex(/^[a-z][a-z0-9-]*$/)

/** ISO 3166-1 alpha-3, e.g. "HUN"; must be a country the map can draw. */
const countryCode = z
  .string()
  .refine(isKnownCode, { error: (issue) => unknownCodeMessage(String(issue.input)) })

/** What happened (or will happen) there: shown as a card beside the globe, in file order. */
export const GlobeStorySchema = z.strictObject({
  place: text,
  when: text,
  text,
  /** Pages of this site that tell more. */
  links: z.array(z.strictObject({ label: text, to: z.string().regex(/^\/[a-z]/) })).min(1),
})

export const GlobeCountrySchema = z.strictObject({
  code: countryCode,
  status: key,
  /** People I know there. Numbers only, never names. */
  count: z.int().positive().optional(),
  note: text.optional(),
  story: GlobeStorySchema.optional(),
})

export const GlobeStatusSchema = z.strictObject({
  key,
  label: text,
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  /** Joins the description of the mode once a country has this status. */
  adds: text.optional(),
})

export const GlobeModeSchema = z
  .strictObject({
    key,
    label: text,
    description: text,
    /** Draws an arc from the home country to every country in this mode. */
    arcsFromHome: z.boolean().default(false),
    statuses: z.array(GlobeStatusSchema).min(1),
    countries: z.array(GlobeCountrySchema),
  })
  .superRefine((mode, ctx) => {
    const known = new Set(mode.statuses.map((status) => status.key))
    if (known.size < mode.statuses.length) {
      ctx.addIssue(`${mode.key}: every status needs its own key`)
    }
    const seen = new Set<string>()
    for (const country of mode.countries) {
      if (!known.has(country.status)) {
        ctx.addIssue(`${mode.key}: ${country.code} has unknown status "${country.status}"`)
      }
      if (seen.has(country.code)) ctx.addIssue(`${mode.key}: ${country.code} appears twice`)
      seen.add(country.code)
    }
  })

export const GlobeSchema = z
  .strictObject({
    /** Where I live: the start of the arcs and the first view. */
    home: z.strictObject({ code: countryCode, label: text }),
    modes: z.array(GlobeModeSchema).min(1),
  })
  .superRefine(({ modes }, ctx) => {
    if (new Set(modes.map((mode) => mode.key)).size < modes.length) {
      ctx.addIssue('modes: every mode needs its own key')
    }
  })

export type GlobeStory = z.infer<typeof GlobeStorySchema>
export type GlobeMode = z.infer<typeof GlobeModeSchema>
export type GlobeData = z.infer<typeof GlobeSchema>

export const globeSource: ContentSource<GlobeData> = {
  id: 'globe',
  files: { globe: 'content/globe.json' },
  copyRules: 'error',
  build: (raw) => readJson(GlobeSchema, raw.globe, 'content/globe.json'),
}
