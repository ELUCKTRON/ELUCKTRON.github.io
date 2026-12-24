import type { ReactNode } from 'react'
import type { GraphRole } from '@/data/experienceData'
import { cn } from '@/lib/utils'

interface RoleTitleProps {
  role: GraphRole
  /** Left of main on desktop: the text is mirrored, so it reads outward from the graph. */
  left: boolean
  /** Sits at the end of the first line. */
  children?: ReactNode
}

/** When, what and where of a role. Phrasing content only, so it can sit inside a button. */
export default function RoleTitle({ role, left, children }: RoleTitleProps) {
  return (
    <span className={cn('block', left && 'lg:text-right')}>
      <span
        className={cn(
          'flex min-h-8 items-center gap-x-3 font-mono text-xs text-muted-foreground',
          left && 'lg:flex-row-reverse',
        )}
      >
        <span className={cn(role.current && 'text-highlight')}>{role.period}</span>
        <span aria-hidden="true" className="hidden min-[400px]:inline">
          {role.hash}
        </span>
        {children}
      </span>
      <span className="mt-1 block font-heading text-xl leading-snug font-semibold tracking-tight text-balance decoration-primary/60 underline-offset-[6px] group-hover:underline sm:text-2xl">
        {role.title}
      </span>
      <span className="mt-1 block text-sm text-muted-foreground">{role.org}</span>
    </span>
  )
}
