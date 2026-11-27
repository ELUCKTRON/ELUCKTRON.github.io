import { ArrowRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { networkEdges, networkLayers } from '@/data/networkData'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/utils'
import type { NetworkLayer, NetworkNode } from '@/types/portfolio'

const LAYER_CAPTION: Record<NetworkLayer, string> = {
  input: 'Where I come from',
  hidden: 'What it taught me',
  output: "Where I'm heading",
}

const LAYER_COLOR: Record<NetworkLayer, string> = {
  input: 'var(--kind-study)',
  hidden: 'var(--kind-course)',
  output: 'var(--primary)',
}

/** Drawing space for each orientation; the box keeps the same aspect ratio on screen. */
const SPACE = {
  wide: { width: 1600, height: 760, aspect: 'aspect-[1600/760]' },
  tall: { width: 900, height: 1300, aspect: 'aspect-[900/1300]' },
}

interface Placed {
  node: NetworkNode
  x: number
  y: number
  /** Position within its layer. */
  slot: number
}

function placeNodes(wide: boolean): Placed[] {
  const { width, height } = wide ? SPACE.wide : SPACE.tall
  const layerCount = networkLayers.length
  return networkLayers.flatMap((nodes, layerIndex) => {
    // Layers spread along the main axis, nodes evenly across the other one.
    const along = (wide ? width : height) * ((layerIndex + 0.5) / layerCount)
    const span = wide ? height : width
    const margin = span * 0.1
    return nodes.map((node, i) => {
      const across = margin + ((i + 0.5) * (span - 2 * margin)) / nodes.length
      return wide ? { node, x: along, y: across, slot: i } : { node, x: across, y: along, slot: i }
    })
  })
}

function edgePath(a: Placed, b: Placed, wide: boolean) {
  if (wide) {
    const mid = (a.x + b.x) / 2
    return `M ${a.x} ${a.y} C ${mid} ${a.y}, ${mid} ${b.y}, ${b.x} ${b.y}`
  }
  const mid = (a.y + b.y) / 2
  return `M ${a.x} ${a.y} C ${a.x} ${mid}, ${b.x} ${mid}, ${b.x} ${b.y}`
}

/** Every node connected to `title` upstream or downstream, so a whole path lights up. */
function connected(title: string) {
  const result = new Set([title])
  const walk = (current: string, forward: boolean) => {
    for (const edge of networkEdges) {
      const [from, to] = forward ? [edge.from, edge.to] : [edge.to, edge.from]
      if (from === current && !result.has(to)) {
        result.add(to)
        walk(to, forward)
      }
    }
  }
  walk(title, true)
  walk(title, false)
  return result
}

/** "How I got here" as a small neural network: background -> what it taught me -> direction. */
export default function NeuralNetwork() {
  const wide = useMediaQuery('(min-width: 768px)')
  const space = wide ? SPACE.wide : SPACE.tall
  const placed = useMemo(() => placeNodes(wide), [wide])
  const byTitle = useMemo(() => new Map(placed.map((p) => [p.node.title, p])), [placed])

  const output = networkLayers.at(-1)?.[0]
  const [selected, setSelected] = useState(output?.title ?? placed[0]?.node.title)
  const lit = useMemo(() => (selected ? connected(selected) : new Set<string>()), [selected])
  const selectedNode = selected ? byTitle.get(selected)?.node : undefined

  const toPercent = (p: Placed) => ({
    left: `${(p.x / space.width) * 100}%`,
    top: `${(p.y / space.height) * 100}%`,
  })

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-center">
      <div className={cn('relative w-full', space.aspect)}>
        <svg
          viewBox={`0 0 ${space.width} ${space.height}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 size-full overflow-visible"
        >
          {networkEdges.map((edge, index) => {
            const a = byTitle.get(edge.from)
            const b = byTitle.get(edge.to)
            if (!a || !b) return null
            const d = edgePath(a, b, wide)
            const on = lit.has(edge.from) && lit.has(edge.to)
            return (
              <g key={`${edge.from}->${edge.to}`}>
                <path
                  d={d}
                  fill="none"
                  vectorEffect="non-scaling-stroke"
                  className={cn(
                    'transition-[stroke,opacity] duration-300',
                    on ? 'opacity-80' : 'opacity-30',
                  )}
                  stroke={on ? 'var(--primary)' : 'var(--muted-foreground)'}
                  strokeWidth={on ? 1.5 : 1}
                />
                {/* A signal travelling along the connection. */}
                <path
                  d={d}
                  fill="none"
                  pathLength={100}
                  vectorEffect="non-scaling-stroke"
                  stroke={on ? 'var(--primary)' : 'var(--muted-foreground)'}
                  strokeWidth={on ? 2.5 : 1.5}
                  strokeLinecap="round"
                  strokeDasharray="2 98"
                  className={cn(
                    'motion-safe:animate-[signal_2.6s_linear_infinite] motion-reduce:hidden',
                    on ? 'opacity-100' : 'opacity-30',
                  )}
                  style={{ animationDelay: `${(index % 5) * -0.5}s` }}
                />
              </g>
            )
          })}
        </svg>

        {wide &&
          networkLayers.map((nodes, index) => (
            <p
              key={nodes[0].layer}
              aria-hidden="true"
              className="absolute -top-8 -translate-x-1/2 font-mono text-[11px] whitespace-nowrap text-muted-foreground"
              style={{ left: `${((index + 0.5) / networkLayers.length) * 100}%` }}
            >
              {LAYER_CAPTION[nodes[0].layer]}
            </p>
          ))}

        <ul aria-label="How I got here">
          {placed.map((p) => {
            const { node } = p
            const active = node.title === selected
            const on = lit.has(node.title)
            const color = LAYER_COLOR[node.layer]
            // Phones: neighbours alternate above and below so their labels never touch.
            const labelSide = !wide
              ? cn(
                  'left-1/2 w-20 -translate-x-1/2 text-center text-[10px]',
                  p.slot % 2 === 0 ? 'top-5' : 'bottom-5',
                )
              : node.layer === 'input'
                ? 'right-6 top-1/2 -translate-y-1/2 text-right'
                : node.layer === 'output'
                  ? 'left-8 top-1/2 -translate-y-1/2'
                  : 'top-5 left-1/2 -translate-x-1/2 text-center'
            return (
              <li key={node.title} className="absolute" style={toPercent(p)}>
                <button
                  type="button"
                  aria-pressed={active}
                  onPointerEnter={() => setSelected(node.title)}
                  onFocus={() => setSelected(node.title)}
                  onClick={() => setSelected(node.title)}
                  className="group relative block focus-visible:outline-none"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute top-0 left-0 block -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-background transition-[transform,box-shadow] duration-300 group-focus-visible:ring-3 group-focus-visible:ring-ring/60',
                      node.layer === 'output' ? 'size-7' : 'size-5',
                      active && 'scale-125',
                    )}
                    style={{
                      borderColor: color,
                      boxShadow: on
                        ? `0 0 0 4px color-mix(in oklch, ${color} 18%, transparent)`
                        : undefined,
                    }}
                  >
                    <span
                      className="absolute inset-1 rounded-full transition-opacity"
                      style={{ background: color, opacity: on ? 1 : 0.35 }}
                    />
                  </span>
                  <span
                    className={cn(
                      'absolute font-mono text-xs leading-tight whitespace-nowrap transition-colors',
                      !wide && 'whitespace-normal',
                      labelSide,
                      on ? 'text-foreground' : 'text-muted-foreground',
                    )}
                  >
                    {node.short}
                  </span>
                  <span className="sr-only">
                    {LAYER_CAPTION[node.layer]}: {node.title}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      {selectedNode && (
        <div aria-live="polite" className="rounded-md border border-border bg-card/50 p-6">
          <p className="font-mono text-xs" style={{ color: LAYER_COLOR[selectedNode.layer] }}>
            {LAYER_CAPTION[selectedNode.layer]}
            {selectedNode.period && (
              <span className="text-muted-foreground"> / {selectedNode.period}</span>
            )}
          </p>
          <h3 className="mt-3 text-2xl text-balance">{selectedNode.title}</h3>
          <p className="mt-3 text-pretty text-muted-foreground">{selectedNode.detail}</p>
          {selectedNode.links.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className="mt-5 inline-flex items-center gap-1.5 underline decoration-primary/60 underline-offset-[6px] hover:decoration-primary"
            >
              {link.label}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
