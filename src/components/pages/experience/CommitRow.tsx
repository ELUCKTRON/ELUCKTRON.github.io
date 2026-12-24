import { ChevronDown } from 'lucide-react'
import { memo, useId } from 'react'
import type { GraphRole } from '@/data/experienceData'
import { useEntryState } from '@/hooks/useEntryState'
import { cn } from '@/lib/utils'
import { depthColor } from '@/utils/depth'
import type { GraphRow } from './graphLayout'
import GraphCell from './GraphCell'
import RoleDetails from './RoleDetails'
import RoleTitle from './RoleTitle'
import type { RailGeometry } from './RowRail'

interface CommitRowProps {
  row: GraphRow
  role: GraphRole
  geometry: RailGeometry
  below: number
}

/**
 * A role: who, where, when and the result in one line are always in view; the details open. It keeps
 * its own open state, so opening one renders no other row, and Back finds it as it was. On desktop
 * the details open on the empty side of main, beside the title, so neither side is left with a hole.
 */
const CommitRow = memo(function CommitRow({ row, role, geometry, below }: CommitRowProps) {
  // Current work and work that can be looked at start open.
  const [state, setState] = useEntryState<'open' | 'closed'>(
    `role-${role.slug}`,
    role.current || role.shown ? 'open' : 'closed',
  )
  const open = state === 'open'
  const panelId = useId()
  const left = row.side === 'left'
  const branch = row.rails.find((rail) => rail.part === 'start')
  // From the edge of the commit, across main, to the details.
  const reach = Math.abs(branch?.lane ?? 1) * geometry.lane - 10

  const details = role.hasDetails && (
    <>
      <span
        aria-hidden="true"
        className={cn(
          'absolute top-4 hidden border-t border-dashed transition-opacity duration-300 lg:block',
          !open && 'opacity-0',
        )}
        style={{
          [left ? 'left' : 'right']: -reach,
          width: reach + geometry.width / 2,
          borderColor: depthColor(branch?.depth ?? 0),
        }}
      />
      <div
        id={panelId}
        inert={!open}
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none',
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="pt-4 lg:pt-0">
            <RoleDetails role={role} />
          </div>
        </div>
      </div>
    </>
  )

  return (
    <GraphCell
      row={row}
      geometry={geometry}
      below={below}
      className="min-h-32 pb-10"
      aside={details}
    >
      {role.hasDetails ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setState(open ? 'closed' : 'open')}
          className="group block w-full rounded-lg text-left focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <RoleTitle role={role} left={left}>
            <ChevronDown
              aria-hidden="true"
              className="ml-auto size-4 shrink-0 transition-transform duration-300 group-hover:text-foreground group-aria-expanded:rotate-180 motion-reduce:transition-none lg:ml-0"
            />
          </RoleTitle>
        </button>
      ) : (
        <RoleTitle role={role} left={left} />
      )}
      <p
        className={cn(
          'mt-2 max-w-md text-sm leading-relaxed text-balance text-foreground/85 sm:text-base',
          left && 'lg:ml-auto lg:text-right',
        )}
      >
        {role.summary}
      </p>
    </GraphCell>
  )
})

export default CommitRow
