import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Small label for a technology or topic. */
export default function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-block rounded-full border border-border px-3 py-1 text-[13px] text-foreground/85',
        className,
      )}
    >
      {children}
    </span>
  )
}
