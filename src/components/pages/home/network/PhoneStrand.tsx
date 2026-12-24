import { network } from '@/data/networkData'
import type { NetworkNode as Node } from '@/types/portfolio'
import { LAYER_CAPTION, toneColor } from './layers'
import NetworkLine from './NetworkLine'
import NetworkNode from './NetworkNode'
import { stepPath, STRAND } from './phoneLayout'

function Row({ nodes }: { nodes: Node[] }) {
  if (nodes.length === 0) return null
  return (
    <ul aria-label={LAYER_CAPTION[nodes[0].layer]} className="grid grid-cols-2 gap-x-1">
      {nodes.map((node) => (
        <li key={node.title}>
          <NetworkNode node={node} stub={false} className="size-full items-start" />
        </li>
      ))}
    </ul>
  )
}

/** What stands behind one need: what I learned for it, and where that began. */
export default function PhoneStrand({ need }: { need: string }) {
  const learned = network.feeders(need)
  const starts = network.layers[0].filter(({ feeds }) =>
    learned.some(({ title }) => feeds.includes(title)),
  )
  const color = toneColor(network.tone(need))

  return (
    <div
      className="mt-4 min-h-62 rounded-2xl border bg-card/50 px-2 py-3 transition-colors duration-300"
      style={{ borderColor: `color-mix(in oklab, ${color} 45%, transparent)` }}
    >
      <p aria-hidden="true" className="pb-1 pl-1 text-sm text-muted-foreground">
        {LAYER_CAPTION.learned}
      </p>
      <Row nodes={learned} />
      <div className="relative">
        <svg
          viewBox={`0 0 ${STRAND.width} ${STRAND.height}`}
          aria-hidden="true"
          className="block w-full overflow-visible"
        >
          {starts.flatMap((start, below) =>
            learned.map(({ title }, above) =>
              start.feeds.includes(title) ? (
                <NetworkLine
                  key={`${start.title}->${title}`}
                  from={start.title}
                  to={title}
                  layer={0}
                  color={color}
                  path={stepPath(STRAND.tile(above), STRAND.tile(below), STRAND.height)}
                />
              ) : null,
            ),
          )}
        </svg>
        <p
          aria-hidden="true"
          className="absolute bottom-1 left-11.5 text-[13px] text-muted-foreground"
        >
          {LAYER_CAPTION.start}
        </p>
      </div>
      <Row nodes={starts} />
    </div>
  )
}
