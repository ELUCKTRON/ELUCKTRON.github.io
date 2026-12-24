import { cn } from '@/lib/utils'
import { KNOB, WOOD_DOOR, WOOD_PANEL } from './wood'

const DOOR =
  'absolute inset-y-0 w-1/2 border border-black/40 p-4 shadow-[inset_0_1px_0_rgb(255_255_255/0.16)] motion-reduce:transition-none sm:p-6'

const HANDLE =
  'absolute top-1/2 size-4 -translate-y-1/2 rounded-full shadow-[0_2px_4px_rgb(0_0_0/0.6)]'

/** Solid while it swings: it fades only when it already stands nearly edge-on. */
const SWING = {
  open: '[transition:transform_700ms_ease-in-out,opacity_200ms_500ms,visibility_0s_700ms]',
  shut: '[transition:transform_700ms_ease-in-out,opacity_200ms]',
}

function Door({ side, open }: { side: 'left' | 'right'; open: boolean }) {
  const left = side === 'left'
  return (
    <div
      className={cn(
        open ? SWING.open : SWING.shut,
        DOOR,
        left ? 'left-0 origin-left rounded-l-sm' : 'right-0 origin-right rounded-r-sm',
        open && 'invisible opacity-0',
        open &&
          (left
            ? '[transform:perspective(2400px)_rotateY(-84deg)]'
            : '[transform:perspective(2400px)_rotateY(84deg)]'),
      )}
      style={{ background: WOOD_DOOR }}
    >
      {/* Raised panel in the middle of the door. */}
      <div
        className="size-full rounded-[2px] shadow-[0_0_0_1px_rgb(0_0_0/0.45),0_0_0_5px_rgb(255_255_255/0.05),inset_2px_2px_3px_rgb(255_255_255/0.14),inset_-3px_-3px_6px_rgb(0_0_0/0.45)]"
        style={{ background: WOOD_PANEL }}
      />
      <span
        className={cn(HANDLE, left ? 'right-0.5 sm:right-1' : 'left-0.5 sm:left-1')}
        style={{ background: KNOB }}
      />
    </div>
  )
}

/**
 * Two solid doors that hide a shelf until they are opened. For the mouse; the button beside them does
 * the same. They keep catching the pointer while they swing: opening moves the books under it, and
 * the second half of a double click must not pull one out.
 */
export default function WoodenDoors({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  return (
    <div
      aria-hidden="true"
      onClick={open ? undefined : onOpen}
      className={cn(
        'absolute inset-0',
        open ? 'invisible [transition:visibility_0s_700ms]' : 'cursor-pointer',
      )}
    >
      <Door side="left" open={open} />
      <Door side="right" open={open} />
    </div>
  )
}
