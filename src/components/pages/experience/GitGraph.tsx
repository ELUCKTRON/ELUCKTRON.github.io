import { ArrowRight } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { KIND_META } from '@/components/pages/news/kinds'
import { experienceGraph, type GraphRole } from '@/data/experienceData'
import { getProject } from '@/data/projectsData'
import { formatDate } from '@/utils/date'

const LANE = 26
const FORK = 26
const HEAD_ROW = 'head'

const laneX = (lane: number) => 12 + lane * LANE
const colorOf = (role: GraphRole) => `var(${KIND_META[role.kind].token})`

/** Experience as `git log --graph`: each role is a branch off main, newest at the top. */
export default function GitGraph() {
  const { rows, lanes } = experienceGraph
  const graphWidth = laneX(lanes) + 20
  const containerRef = useRef<HTMLDivElement>(null)
  const anchorRefs = useRef(new Map<string, HTMLElement>())
  const [layout, setLayout] = useState<{ height: number; y: Record<string, number> }>({
    height: 0,
    y: {},
  })
  const [hovered, setHovered] = useState<string>()
  const [open, setOpen] = useState<string>()
  const measureRef = useRef<() => void>(undefined)

  // Lines follow the text: measure each row's anchor whenever the list changes size.
  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return
    const measure = () => {
      const top = container.getBoundingClientRect().top
      const y: Record<string, number> = {}
      anchorRefs.current.forEach((element, key) => {
        const box = element.getBoundingClientRect()
        y[key] = box.top - top + box.height / 2
      })
      setLayout({ height: container.offsetHeight, y })
    }
    measureRef.current = measure
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  // Opening or closing a commit moves every row below it: measure again right away.
  useLayoutEffect(() => {
    measureRef.current?.()
  }, [open])

  const anchor = (key: string) => (element: HTMLElement | null) => {
    if (element) anchorRefs.current.set(key, element)
    else anchorRefs.current.delete(key)
  }

  const roles = rows.filter((row) => row.type === 'commit').map((row) => row.role)
  const x0 = laneX(0)
  const headY = layout.y[HEAD_ROW] ?? 0
  const bottomY = layout.height - 8

  return (
    <div ref={containerRef} className="relative">
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 overflow-visible"
        width={graphWidth}
        height={layout.height}
      >
        <line
          x1={x0}
          y1={headY}
          x2={x0}
          y2={bottomY}
          stroke="var(--muted-foreground)"
          strokeOpacity={0.45}
          strokeWidth={2}
        />
        {roles.map((role) => {
          const yS = layout.y[`commit-${role.slug}`]
          if (yS === undefined) return null
          const yE = role.end ? layout.y[`merge-${role.slug}`] : headY
          const x = laneX(role.lane)
          const lit = hovered === role.slug || open === role.slug
          const d = [
            `M ${x0} ${yS + FORK} C ${x0} ${yS + FORK / 3}, ${x} ${yS + (FORK * 2) / 3}, ${x} ${yS}`,
            role.end && yE !== undefined
              ? `L ${x} ${yE + FORK} C ${x} ${yE + FORK / 3}, ${x0} ${yE + (FORK * 2) / 3}, ${x0} ${yE}`
              : `L ${x} ${headY + 10}`,
          ].join(' ')
          return (
            <g
              key={role.slug}
              className="transition-opacity duration-200"
              opacity={hovered && !lit ? 0.35 : 1}
            >
              <path
                d={d}
                fill="none"
                stroke={colorOf(role)}
                strokeWidth={lit ? 3 : 2}
                strokeLinecap="round"
              />
              {!role.end && (
                <path
                  d={`M ${x - 5} ${headY + 16} L ${x} ${headY + 9} L ${x + 5} ${headY + 16}`}
                  fill="none"
                  stroke={colorOf(role)}
                  strokeWidth={2}
                />
              )}
              <circle
                cx={x}
                cy={yS}
                r={lit ? 8 : 6.5}
                fill={colorOf(role)}
                stroke="var(--background)"
                strokeWidth={3}
              />
              {role.end && yE !== undefined && (
                <circle
                  cx={x0}
                  cy={yE}
                  r={5}
                  fill="var(--background)"
                  stroke={colorOf(role)}
                  strokeWidth={2}
                />
              )}
            </g>
          )
        })}
        <circle cx={x0} cy={headY} r={5} fill="var(--foreground)" />
      </svg>

      <ol aria-label="Work history, newest first" style={{ paddingLeft: graphWidth }}>
        <li className="pb-6 font-mono text-xs text-muted-foreground">
          <span ref={anchor(HEAD_ROW)} className="inline-block leading-5">
            <span className="text-foreground">HEAD</span> -&gt; main / now
          </span>
        </li>
        {rows.map((row) => {
          const { role } = row
          if (row.type === 'merge') {
            return (
              <li
                key={`merge-${role.slug}`}
                className="pb-6 font-mono text-xs text-muted-foreground"
              >
                <span ref={anchor(`merge-${role.slug}`)} className="inline-block leading-5">
                  Merge branch &apos;{role.slug}&apos; into main{' '}
                  <span className="text-muted-foreground/70">
                    / {role.endLabel ?? formatDate(role.end ?? '')}
                  </span>
                </span>
              </li>
            )
          }
          const expanded = open === role.slug
          const project = role.project ? getProject(role.project) : undefined
          const panelId = `commit-${role.slug}`
          return (
            <li
              key={`commit-${role.slug}`}
              className="pb-8"
              onPointerEnter={() => setHovered(role.slug)}
              onPointerLeave={() => setHovered(undefined)}
            >
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpen(expanded ? undefined : role.slug)}
                onFocus={() => setHovered(role.slug)}
                onBlur={() => setHovered(undefined)}
                className="group block w-full rounded-sm text-left focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <span
                  ref={anchor(`commit-${role.slug}`)}
                  className="flex items-center gap-3 font-mono text-xs leading-6"
                >
                  <span aria-hidden="true" style={{ color: colorOf(role) }}>
                    {role.hash}
                  </span>
                  {role.current && (
                    <span className="rounded-sm border border-primary/40 px-1.5 text-primary">
                      now
                    </span>
                  )}
                  <span className="text-muted-foreground">{role.period}</span>
                </span>
                <span className="mt-1 block font-heading text-2xl leading-snug underline-offset-[6px] group-hover:underline group-hover:decoration-primary/50">
                  {role.title}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">{role.org}</span>
              </button>

              {expanded && (
                <div
                  id={panelId}
                  className="mt-4 max-w-2xl rounded-md border border-border bg-card/60 p-5 font-mono text-xs"
                >
                  <p className="text-muted-foreground">
                    <span style={{ color: colorOf(role) }}>commit {role.hash}</span>
                    <br />
                    Date: {role.period}
                  </p>
                  <p className="mt-4 font-sans text-base leading-relaxed text-pretty text-foreground">
                    {role.summary}
                  </p>
                  {project && (
                    <Link
                      to={`/projects/${project.slug}`}
                      className="mt-4 inline-flex items-center gap-1.5 font-sans text-sm underline decoration-primary/60 underline-offset-4 hover:decoration-primary"
                    >
                      See {project.title}
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
