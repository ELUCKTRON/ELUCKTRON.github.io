import { cn } from '@/lib/utils'
import type { Status } from '@/types/portfolio'

const STYLES: Record<Status, string> = {
  built: 'border-kind-life/50 text-kind-life',
  designed: 'border-kind-work/50 text-kind-work',
  concept: 'border-kind-course/50 text-kind-course',
}

const TITLES: Record<Status, string> = {
  built: 'Built and working',
  designed: 'Designed on paper and in a mock demo, nothing physical built',
  concept: 'Concept only, nothing built',
}

/** Small tag that keeps built work and paper designs apart. */
export default function StatusTag({ status, className }: { status: Status; className?: string }) {
  return (
    <span
      title={TITLES[status]}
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
