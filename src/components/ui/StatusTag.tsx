import { cn } from '@/lib/utils'
import type { Status } from '@/types/portfolio'
import { STATUS_DESCRIPTIONS, STATUS_LABELS } from '@/utils/status'

/** The dot says it without colour too: full = built, half = designed, empty = concept. */
const DOTS: Record<Status, string> = {
  built: 'border-kind-life bg-kind-life',
  designed: 'border-kind-work bg-[linear-gradient(90deg,var(--kind-work)_50%,transparent_50%)]',
  concept: 'border-kind-course',
}

/** Small tag that keeps built work and paper designs apart. */
export default function StatusTag({ status, className }: { status: Status; className?: string }) {
  return (
    <span
      title={STATUS_DESCRIPTIONS[status]}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-0.5 text-[13px] font-medium text-foreground',
        className,
      )}
    >
      <span aria-hidden="true" className={cn('size-2.5 rounded-full border-2', DOTS[status])} />
      {STATUS_LABELS[status]}
    </span>
  )
}
