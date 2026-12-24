import { memo } from 'react'
import type { GraphRole } from '@/data/experienceData'
import { cn } from '@/lib/utils'
import { formatDate } from '@/utils/date'
import type { GraphRow } from './graphLayout'
import GraphCell from './GraphCell'
import type { RailGeometry } from './RowRail'

interface MergeRowProps {
  row: GraphRow
  role: GraphRole
  geometry: RailGeometry
  below: number
}

/** The end of a role: its branch goes back into main. The line says so in plain words. */
const MergeRow = memo(function MergeRow({ row, role, geometry, below }: MergeRowProps) {
  return (
    <GraphCell row={row} geometry={geometry} below={below} className="min-h-16 pb-3">
      <p
        className={cn(
          'pt-1.5 font-mono text-xs leading-5 text-muted-foreground',
          row.side === 'left' && 'lg:text-right',
        )}
      >
        {role.title} ended, {role.endLabel ?? formatDate(role.end ?? '')}
      </p>
    </GraphCell>
  )
})

export default MergeRow
