export interface PipelineStep {
  /** Steps that follow each other in the same stage share one region. */
  stage: string
  title: string
  detail: string
}

export interface PipelineNode {
  x: number
  y: number
  title: string
  /** The detail text, broken into lines that fit the box. */
  lines: string[]
}

export interface PipelineStage {
  label: string
  x: number
  y: number
  width: number
  height: number
}

export interface PipelineLayout {
  width: number
  height: number
  nodeWidth: number
  nodeHeight: number
  stages: PipelineStage[]
  nodes: PipelineNode[]
  /** Arrow lines between neighbouring nodes. */
  arrows: string[]
}

/** "narrow" is a column with smaller boxes, so its text keeps its size on small phones. */
export type Orientation = 'horizontal' | 'vertical' | 'narrow'

const PAD = 14
const LABEL_HEIGHT = 30
const LINE_HEIGHT = 20
/** Title line and the space around the text of a node. */
const NODE_CHROME = 62
const SIZES = {
  horizontal: { nodeWidth: 212, chars: 25, inner: 40, outer: 44 },
  vertical: { nodeWidth: 312, chars: 38, inner: 34, outer: 40 },
  narrow: { nodeWidth: 236, chars: 28, inner: 30, outer: 36 },
}

/** Breaks text into lines of at most `max` characters, between words. */
export function wrapText(text: string, max: number) {
  const lines: string[] = []
  for (const word of text.split(/\s+/)) {
    const last = lines[lines.length - 1]
    if (last !== undefined && last.length + 1 + word.length <= max) {
      lines[lines.length - 1] = `${last} ${word}`
    } else {
      lines.push(word)
    }
  }
  return lines
}

/** Consecutive steps with the same stage. */
export function groupStages(steps: PipelineStep[]) {
  const groups: { label: string; steps: PipelineStep[] }[] = []
  for (const step of steps) {
    const last = groups[groups.length - 1]
    if (last?.label === step.stage) last.steps.push(step)
    else groups.push({ label: step.stage, steps: [step] })
  }
  return groups
}

/** Places every box and arrow of the diagram, in a row or in a column. */
export function layoutPipeline(steps: PipelineStep[], orientation: Orientation): PipelineLayout {
  const { nodeWidth, chars, inner, outer } = SIZES[orientation]
  const row = orientation === 'horizontal'
  const texts = new Map(steps.map((step) => [step, wrapText(step.detail, chars)]))
  const nodeHeight =
    NODE_CHROME + LINE_HEIGHT * Math.max(1, ...[...texts.values()].map((lines) => lines.length))

  const stages: PipelineStage[] = []
  const nodes: PipelineNode[] = []
  // Where the next stage starts along the direction of the flow.
  let start = 1
  for (const group of groupStages(steps)) {
    const count = group.steps.length
    const span = count * (row ? nodeWidth : nodeHeight) + (count - 1) * inner
    const stage = {
      label: group.label,
      x: row ? start : 1,
      y: row ? 1 : start,
      width: (row ? span : nodeWidth) + 2 * PAD,
      height: (row ? nodeHeight : span) + PAD + LABEL_HEIGHT,
    }
    stages.push(stage)
    group.steps.forEach((step, index) => {
      nodes.push({
        x: stage.x + PAD + (row ? index * (nodeWidth + inner) : 0),
        y: stage.y + LABEL_HEIGHT + (row ? 0 : index * (nodeHeight + inner)),
        title: step.title,
        lines: texts.get(step) ?? [],
      })
    })
    start += (row ? stage.width : stage.height) + outer
  }

  const arrows = nodes.slice(1).map((node, index) => {
    const from = nodes[index]
    return row
      ? `M${from.x + nodeWidth + 4} ${from.y + nodeHeight / 2}H${node.x - 6}`
      : `M${from.x + nodeWidth / 2} ${from.y + nodeHeight + 4}V${node.y - 6}`
  })

  const end = start - outer + 1
  return {
    width: row ? end : nodeWidth + 2 * PAD + 2,
    height: row ? nodeHeight + PAD + LABEL_HEIGHT + 2 : end,
    nodeWidth,
    nodeHeight,
    stages,
    nodes,
    arrows,
  }
}
