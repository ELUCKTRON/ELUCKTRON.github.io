import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { GraphRow } from './graphLayout'
import RowRail, { type RailGeometry } from './RowRail'

interface GraphCellProps {
  row: GraphRow
  geometry: RailGeometry
  below: number
  className?: string
  children: ReactNode
  /** Shown under the text on small screens, and across main from it on desktop. */
  aside?: ReactNode
}

/** Frame of a row: its piece of the graph, and its text on the branch's side of main. */
export default function GraphCell({
  row,
  geometry,
  below,
  className,
  children,
  aside,
}: GraphCellProps) {
  const left = row.side === 'left'
  const nearLeft = 'lg:col-start-1 lg:row-start-1 lg:pr-(--half)'
  const nearRight = 'lg:col-start-2 lg:row-start-1 lg:pl-(--half)'
  const space = {
    '--graph': `${geometry.width}px`,
    '--half': `${geometry.width / 2}px`,
  } as CSSProperties

  return (
    <li
      data-role={row.slug}
      style={space}
      className={cn('relative pl-(--graph) lg:grid lg:grid-cols-2 lg:pl-0', className)}
    >
      <RowRail row={row} geometry={geometry} below={below} />
      <div className={cn('relative min-w-0', left ? nearLeft : nearRight)}>{children}</div>
      {aside && <div className={cn('relative min-w-0', left ? nearRight : nearLeft)}>{aside}</div>}
    </li>
  )
}
