import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Small monospace label for tech, topics and status. */
export default function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-block rounded-sm border border-border px-2 py-0.5 font-mono text-xs text-muted-foreground',
        className,
      )}
    >
      {children}
    </span>
  )
}
