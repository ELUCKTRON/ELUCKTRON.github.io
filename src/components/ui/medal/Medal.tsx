import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import './medal.css'

interface MedalProps {
  /** 1 gold, 2 silver, 3 bronze; any other place keeps the text colour around it. */
  rank: number
  children: ReactNode
  className?: string
}

/** A place ("1st") in the metal of its medal. For large text, from about 24px. */
export default function Medal({ rank, children, className }: MedalProps) {
  return (
    <span data-rank={rank} className={cn('medal', className)}>
      {children}
    </span>
  )
}
