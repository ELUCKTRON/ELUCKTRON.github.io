import { useId, useMemo } from 'react'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { layoutPipeline, type PipelineStep } from './pipelineLayout'

interface PipelineDiagramProps {
  steps: PipelineStep[]
  /** What the diagram shows, read out before the steps. */
  title: string
  note?: string
}

/** The steps of a pipeline as a drawing: a row on wide screens, a column on small ones. */
export default function PipelineDiagram({ steps, title, note }: PipelineDiagramProps) {
  const id = useId()
  const wide = useMediaQuery('(min-width: 64rem)')
  const narrow = useMediaQuery('(max-width: 26rem)')
  const way = wide ? 'horizontal' : narrow ? 'narrow' : 'vertical'
  const layout = useMemo(() => layoutPipeline(steps, way), [steps, way])
  const { width, height, nodeWidth, nodeHeight } = layout
  const description = steps
    .map((step, index) => `Step ${index + 1}, ${step.stage}: ${step.title}. ${step.detail}`)
    .join(' ')

  return (
    <figure className="glass-panel rounded-2xl p-3 sm:p-6">
      <svg
        role="img"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-steps`}
        viewBox={`0 0 ${width} ${height}`}
        style={{ maxWidth: width * 1.1 }}
        className="mx-auto block h-auto w-full"
      >
        <title id={`${id}-title`}>{title}</title>
        <desc id={`${id}-steps`}>{description}</desc>
        <defs>
          <marker
            id={`${id}-arrow`}
            viewBox="0 0 8 8"
            refX={6}
            refY={4}
            markerWidth={8}
            markerHeight={8}
            markerUnits="userSpaceOnUse"
            orient="auto"
          >
            <path d="M1 1l5 3-5 3" className="fill-none stroke-foreground/70" strokeWidth={1.5} />
          </marker>
        </defs>

        {layout.stages.map((stage) => (
          <g key={`${stage.x} ${stage.y}`}>
            <rect
              x={stage.x}
              y={stage.y}
              width={stage.width}
              height={stage.height}
              rx={14}
              strokeDasharray="4 5"
              className="fill-foreground/3 stroke-foreground/25"
            />
            <text x={stage.x + 14} y={stage.y + 20} className="fill-muted-foreground text-[13px]">
              {stage.label}
            </text>
          </g>
        ))}

        {layout.arrows.map((path) => (
          <g key={path} className="fill-none">
            <path
              d={path}
              strokeWidth={1.5}
              markerEnd={`url(#${id}-arrow)`}
              className="stroke-foreground/50"
            />
            <path
              d={path}
              pathLength={100}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeDasharray="14 86"
              className="stroke-highlight motion-safe:animate-[signal_2.2s_linear_infinite] motion-reduce:hidden"
            />
          </g>
        ))}

        {layout.nodes.map((node) => (
          <g key={`${node.x} ${node.y}`} transform={`translate(${node.x} ${node.y})`}>
            <rect
              width={nodeWidth}
              height={nodeHeight}
              rx={10}
              className="fill-card stroke-border"
            />
            <text x={16} y={32} className="fill-foreground font-heading text-[16px] font-semibold">
              {node.title}
            </text>
            <text y={56} className="fill-muted-foreground text-[14px]">
              {node.lines.map((line, index) => (
                <tspan key={line} x={16} dy={index === 0 ? 0 : 20}>
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        ))}
      </svg>
      {note && (
        <figcaption className="mx-auto mt-4 text-center text-sm text-pretty text-muted-foreground">
          {note}
        </figcaption>
      )}
    </figure>
  )
}
