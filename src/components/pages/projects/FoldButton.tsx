import { ChevronDown } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface FoldButtonProps {
  open: boolean
  /** How many projects wait behind it. */
  count: number
  /** Id of the list it opens. */
  controls: string
  onToggle: () => void
}

/** Opens and closes the small projects. It stays above them, so the focus never jumps. */
export default function FoldButton({ open, count, controls, onToggle }: FoldButtonProps) {
  return (
    <p className="mt-10 text-center">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? controls : undefined}
        onClick={onToggle}
        className={cn(
          buttonVariants({ variant: 'outline', size: 'lg' }),
          'h-11 rounded-full px-5 text-base',
        )}
      >
        {open ? 'Show fewer' : `Show ${count} more`}
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'size-4 motion-safe:transition-transform motion-safe:duration-200',
            open && 'rotate-180',
          )}
        />
      </button>
    </p>
  )
}
