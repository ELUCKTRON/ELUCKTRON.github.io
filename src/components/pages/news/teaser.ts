/**
 * Start of a text, at most `max` characters: whole when it fits, otherwise cut at a sentence end or
 * at a word. Done here because browsers drop the ellipsis of clamped lines that are right-aligned.
 */
export function teaser(text: string, max: number) {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const sentence = cut.lastIndexOf('. ')
  if (sentence > max / 2) return cut.slice(0, sentence + 1)
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,:;]$/, '')}…`
}
