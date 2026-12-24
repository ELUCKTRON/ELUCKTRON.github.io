import { useMemo, useRef } from 'react'
import { getRole, roles } from '@/data/experienceData'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import CommitRow from './CommitRow'
import './graph.css'
import { layoutGraph } from './graphLayout'
import MergeRow from './MergeRow'
import RowRail, { type RailGeometry } from './RowRail'
import { useGraphEffects } from './useGraphEffects'

const WIDE_LANE = 48
const NARROW_LANE = 20

/** Desktop has main in the middle; phones and tablets have it on the left. */
const GRAPHS = {
  balanced: layoutGraph(roles, 'balanced'),
  stacked: layoutGraph(roles, 'stacked'),
}

/**
 * Experience as `git log --graph`, newest at the top. Desktop: main on the page's centre axis with
 * the roles on both sides. Phones and tablets: main on the left of one centred column.
 */
export default function GitGraph() {
  const rootRef = useRef<HTMLDivElement>(null)
  const wide = useMediaQuery('(min-width: 64rem)')
  const { rows, lanes } = GRAPHS[wide ? 'balanced' : 'stacked']
  const geometry = useMemo(
    (): RailGeometry =>
      wide
        ? { width: 2 * (lanes * WIDE_LANE + 24), main: lanes * WIDE_LANE + 24, lane: WIDE_LANE }
        : { width: lanes * NARROW_LANE + 28, main: 8, lane: NARROW_LANE },
    [wide, lanes],
  )
  useGraphEffects(rootRef)

  const [head, ...log] = rows
  return (
    <div ref={rootRef} className="mx-auto max-w-2xl lg:max-w-none">
      <div className="relative h-20">
        <RowRail row={head} geometry={geometry} below={log.length} />
        <p className="glass-panel relative w-fit rounded-full px-3.5 py-1 font-mono text-xs leading-5 text-muted-foreground lg:mx-auto">
          <span className="text-highlight">HEAD</span> -&gt; main
        </p>
      </div>
      <ol aria-label="Work history, newest first">
        {log.map((row, index) => {
          const role = getRole(row.slug)
          const Row = row.type === 'merge' ? MergeRow : CommitRow
          return (
            role && (
              <Row
                key={row.key}
                row={row}
                role={role}
                geometry={geometry}
                below={log.length - 1 - index}
              />
            )
          )
        })}
      </ol>
    </div>
  )
}
