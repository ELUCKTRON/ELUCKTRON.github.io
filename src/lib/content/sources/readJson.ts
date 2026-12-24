import type { z } from 'zod'

/** What an entry is called in the file, for the error message. */
const NAMES = ['name', 'title', 'label', 'code', 'slug', 'key']

/** Validates one file; every problem is listed with the file and the entries it is in. */
export function readJson<T>(schema: z.ZodType<T>, raw: unknown, file: string): T {
  const result = schema.safeParse(raw)
  if (result.success) return result.data
  const problems = result.error.issues.map((issue) => {
    let node = raw as Record<PropertyKey, unknown> | undefined
    const owners: string[] = []
    for (const step of issue.path) {
      node = node?.[step] as typeof node
      const name = typeof step === 'number' && NAMES.map((key) => node?.[key]).find(Boolean)
      if (typeof name === 'string') owners.push(`"${name}"`)
    }
    const where = owners.length ? ` in ${owners.join(', ')}` : ''
    return `  ${issue.path.join('.') || '(file)'}${where}: ${issue.message}`
  })
  throw new Error(`${file} is not valid:\n${problems.join('\n')}`)
}
