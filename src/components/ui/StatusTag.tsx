import { cn } from '@/lib/utils'
import type { Status } from '@/types/portfolio'
import { STATUS_DESCRIPTIONS } from '@/utils/status'

const STYLES: Record<Status, string> = {
  built: 'border-kind-life/50 text-kind-life',
  designed: 'border-kind-work/50 text-kind-work',
  concept: 'border-kind-course/50 text-kind-course',
}

/** Small tag that keeps built work and paper designs apart. */
export default function StatusTag({ status, className }: { status: Status; className?: string }) {
  return (
    <span
      title={STATUS_DESCRIPTIONS[status]}
      className={cn(
        'inline-block rounded-sm border px-2 py-0.5 font-mono text-xs',
        STYLES[status],
        className,
      )}
    >
      {status}
    </span>
  )
}
