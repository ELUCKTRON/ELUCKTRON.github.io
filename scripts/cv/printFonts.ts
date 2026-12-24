import { readFileSync } from 'node:fs'

/** Weight and width of each fixed font, as cv-sheet.css asks for them. */
const FACES = [
  { family: 'Mona Sans CV', weight: 400 },
  { family: 'Mona Sans CV', weight: 520 },
  { family: 'Mona Sans CV', weight: 650 },
  { family: 'Hubot Sans CV', weight: 600 },
]

function face({ family, weight }: (typeof FACES)[number]) {
  const file = `fonts/${family.toLowerCase().replaceAll(' ', '-')}-${weight}.woff2`
  const data = readFileSync(new URL(file, import.meta.url)).toString('base64')
  return `@font-face {
    font-family: '${family}';
    font-weight: ${weight};
    font-stretch: 50% 200%;
    src: url(data:font/woff2;base64,${data}) format('woff2');
  }`
}

/**
 * The sheet's fonts as fixed ones, for the PDF only. Same shapes and widths as on the page, so the
 * lines break in the same places. Why: see static-fonts.py.
 */
export const printFontCss = () => `${FACES.map(face).join('\n')}
  .cv-sheet { font-family: 'Mona Sans CV' !important; }
  .cv-sheet :is(h3, h4) { font-family: 'Hubot Sans CV' !important; }`
