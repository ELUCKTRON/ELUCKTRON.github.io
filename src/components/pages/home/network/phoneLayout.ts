/** Drawing space of the phone's picture: needs on the left, robot on the right. */
export const PHONE = {
  width: 350,
  height: 330,
  aspect: 'aspect-[350/330]',
  /** Right edge of the needs, where their lines start. */
  needs: 158,
  robot: { x: 172, y: 4, scale: 0.59 },
}

const TILES = [24, 202]

/** The gap between the two rows under it, two nodes in each; a third node starts a new line. */
export const STRAND = { width: 350, height: 52, tile: (slot: number) => TILES[slot % 2] }

const TURN = 14
const RADIUS = 8

/** Straight down, across just under the row, and straight down again: the caption fits beside it. */
export function stepPath(from: number, to: number, height: number) {
  if (from === to) return `M${from} 0V${height}`
  const way = Math.sign(to - from)
  return [
    `M${from} 0V${TURN - RADIUS}Q${from} ${TURN} ${from + way * RADIUS} ${TURN}`,
    `H${to - way * RADIUS}Q${to} ${TURN} ${to} ${TURN + RADIUS}V${height}`,
  ].join('')
}
