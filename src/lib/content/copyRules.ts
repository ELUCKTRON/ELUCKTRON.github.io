/** Voice rules every piece of site copy must pass. Checked on every build and in tests. */

export const BANNED_WORDS = [
  'passionate',
  'prestigious',
  'esteemed',
  'leverage',
  'synergy',
  'delve',
  'showcase',
  'unique blend',
  'cutting-edge',
  'seamless',
  'innovative',
  'dynamic',
  'journey',
  'robust',
  'world-class',
  'revolutionary',
  'game-changing',
] as const

/** Matched as whole words only: "dynamics" is a real subject in physics and sociology. */
const EXACT_WORDS = new Set<string>(['dynamic'])

// Stems (final "e" dropped) so "leveraging", "showcased", "delving", "journeys" are caught too.
const BANNED = new RegExp(
  `\\b(${BANNED_WORDS.map((word) =>
    EXACT_WORDS.has(word)
      ? `${word}\\b`
      : `${word.replace(/e$/, '').replace('-', '[- ]')}\\w*`,
  ).join('|')})`,
  'i',
)
const EM_DASH = /—/
// "not X, but Y" in one sentence.
const NOT_BUT = /\bnot\b[^.!?]*,\s*but\b/i

export interface CopyViolation {
  path: string
  text: string
  rule: string
}

export function checkText(text: string): string[] {
  const rules: string[] = []
  if (EM_DASH.test(text)) rules.push('em-dash')
  const banned = BANNED.exec(text)
  if (banned) rules.push(`banned word "${banned[0]}"`)
  if (NOT_BUT.test(text)) rules.push('"not X, but Y" construction')
  return rules
}

/** Walks every string in the value and reports rule breaks with their path. */
export function findCopyViolations(value: unknown, path = ''): CopyViolation[] {
  if (typeof value === 'string') {
    return checkText(value).map((rule) => ({ path, text: value, rule }))
  }
  if (Array.isArray(value)) {
    return value.flatMap((entry, index) => findCopyViolations(entry, `${path}[${index}]`))
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, entry]) =>
      findCopyViolations(entry, path ? `${path}.${key}` : key),
    )
  }
  return []
}
