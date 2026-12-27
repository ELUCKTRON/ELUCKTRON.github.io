import { seed } from '../bookColors.ts'

/*
 * Every size here is in rem, like the text on the spines: with a larger browser font the books and
 * their shelves grow with it, so no title is cut off.
 */

/** Height of one shelf row, and of its wooden board: the top in front of the books and the front. */
export const ROW = 16.5
export const BOARD = 1.25

const LINE = 1
const SIDE_PADDING = 1.5
/** Space the printed bands and margins take from the length of the spine. */
const BANDS = 3.125
/** What the star at the foot of a starred book adds to that. */
const STAR = 1.25
/** Average letter width of the spine text, slightly generous. */
const LETTER = 0.4375

/** Lines a text needs when a line holds `max` letters. Only a word longer than a line breaks. */
export function countLines(text: string, max: number) {
  let lines = 1
  let used = 0
  for (const word of text.split(/\s+/)) {
    const next = used ? used + 1 + word.length : word.length
    if (used && next > max) {
      lines++
      used = word.length
    } else {
      used = next
    }
    while (used > max) {
      lines++
      used -= max
    }
  }
  return lines
}

/** Thickness and height of a book: thick enough for its whole title, a little uneven like real books. */
export function spineSize(title: string, starred = false) {
  const n = seed(title)
  const height = 11.25 + (n % 5) * 0.6875
  const length = height - BANDS - (starred ? STAR : 0)
  const lines = countLines(title, Math.floor(length / LETTER))
  const width = SIDE_PADDING + Math.max(lines, 1.4) * LINE + (n % 3) * 0.25
  return { height: `${height}rem`, width: `${width}rem` }
}
