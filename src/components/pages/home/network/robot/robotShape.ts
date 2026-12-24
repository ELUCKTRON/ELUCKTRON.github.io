/** Drawing space of the robot. */
export const ROBOT = { width: 300, height: 480 }

/** Where the line of a need ends, by its glyph: on the part it stands for. */
const ANCHORS: Partial<Record<string, [number, number]>> = {
  eye: [86, 100],
  brain: [104, 222],
  compass: [112, 296],
  hand: [4, 354],
  wheel: [66, 432],
}

export const robotAnchor = (glyph: string): [number, number] => ANCHORS[glyph] ?? [110, 250]
