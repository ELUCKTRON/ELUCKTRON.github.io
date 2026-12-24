import { coursesSource } from './courses.ts'
import { cvSource } from './cv.ts'
import { globeSource } from './globe.ts'
import { linkedinSource } from './linkedin.ts'
import type { ContentSource } from './types.ts'

/** Every JSON-backed content source. Add one by writing its file here and registering it. */
export const contentSources: ContentSource<unknown>[] = [
  coursesSource,
  cvSource,
  globeSource,
  linkedinSource,
]
