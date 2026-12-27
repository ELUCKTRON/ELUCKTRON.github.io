import { cn } from '@/lib/utils'
import { KNOB } from './wood'

/** Thin reflections only: glass that is too milky takes the colour out of the books behind it. */
const GLARE =
  'linear-gradient(112deg, transparent 22%, oklch(1 0 0 / 0.05) 30%, oklch(1 0 0 / 0.012) 44%, transparent 45%, transparent 58%, oklch(1 0 0 / 0.035) 64%, transparent 74%), linear-gradient(180deg, oklch(1 0 0 / 0.04), transparent 12%)'

const DOOR =
  'absolute inset-y-0 w-1/2 border border-white/12 transition-[transform,opacity] duration-700 ease-out motion-reduce:transition-opacity motion-reduce:group-hover/case:transform-none'

/** Both ways in (pointer and keyboard), and while a book of this case is being read. */
const OPEN = {
  left: 'group-hover/case:opacity-0 group-hover/case:[transform:perspective(1800px)_rotateY(-64deg)] group-has-[:focus-visible]/case:opacity-0 group-data-reading/case:opacity-0',
  right:
    'group-hover/case:opacity-0 group-hover/case:[transform:perspective(1800px)_rotateY(64deg)] group-has-[:focus-visible]/case:opacity-0 group-data-reading/case:opacity-0',
}

/** A brass knob at the bottom edge, where it hides no title. */
function Handle({ className }: { className: string }) {
  return (
    <span
      className={cn('absolute bottom-1 size-2.5 rounded-full shadow-md', className)}
      style={{ background: KNOB }}
    />
  )
}

/** Two glass doors that swing open when the case is pointed at. CSS only: nothing re-renders. */
export default function GlassDoors() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div
        className={cn(DOOR, 'left-0 origin-left rounded-l-sm border-r-white/8', OPEN.left)}
        style={{ background: GLARE }}
      >
        <Handle className="right-1.5" />
      </div>
      <div
        className={cn(DOOR, 'right-0 origin-right rounded-r-sm border-l-0', OPEN.right)}
        style={{ background: GLARE }}
      >
        <Handle className="left-1.5" />
      </div>
    </div>
  )
}
