import { memo } from 'react'
import { cn } from '@/lib/utils'
import { spineColor } from '../bookColors'
import SpineFace from './SpineFace'
import { BOARD, ROW, spineSize } from './spineLayout'

interface BookSpineProps {
  bookKey: string
  title: string
  color?: string
  done: boolean
  starred: boolean
  /** Off the shelf: the gap stays, and so does the button, so no pointer or focus event is lost. */
  out: boolean
}

/**
 * One book on its shelf. Clicks, hover and focus are handled once for the whole library (see
 * useLibraryEvents), which finds the book through `data-book`: no callback props to keep stable.
 */
const BookSpine = memo(function BookSpine(props: BookSpineProps) {
  const { bookKey, title, color, done, starred, out } = props
  return (
    <li className="flex items-end" style={{ height: `${ROW}rem`, paddingBottom: `${BOARD}rem` }}>
      <button
        type="button"
        data-book={bookKey}
        aria-haspopup="dialog"
        aria-label={`${title}, ${done ? 'finished' : 'in progress'}${starred ? ', starred' : ''}`}
        className={cn('group/spine block cursor-pointer outline-none', out && 'invisible')}
        style={spineSize(title, starred)}
      >
        {/* The face lifts inside the still button, so the pointer never slips off its lower edge. */}
        {/* Its shadow falls on the next book and on the board under it. */}
        <span className="block size-full rounded-t-[4px] shadow-[3px_0_6px_-1px_rgb(0_0_0/0.6),0_4px_4px_-2px_rgb(0_0_0/0.7)] transition-transform duration-200 ease-out group-hover/spine:-translate-y-3 group-focus-visible/spine:-translate-y-3 group-focus-visible/spine:ring-3 group-focus-visible/spine:ring-[oklch(0.82_0.13_86)] motion-reduce:transition-none">
          <SpineFace title={title} color={spineColor(title, color)} done={done} starred={starred} />
        </span>
      </button>
    </li>
  )
})

export default BookSpine
