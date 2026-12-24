import type { Shelf } from '@/data/educationData'
import { useEntryState } from '@/hooks/useEntryState'
import { cn } from '@/lib/utils'
import Bookcase from './Bookcase'
import WoodenDoors from './WoodenDoors'
import { BRASS } from './wood'

interface CabinetProps {
  shelf: Shelf
  label: string
  openKey?: string
  /** A search looks inside, so the doors stand open while it runs. */
  searching: boolean
}

/** A bookcase behind solid doors: shut on a new visit, as it was left after Back and reload. */
export default function Cabinet({ shelf, label, openKey, searching }: CabinetProps) {
  const [state, setState] = useEntryState<'shut' | 'open'>(`cabinet-${shelf.key}`, 'shut')
  const open = searching || state === 'open'
  return (
    <div className="relative">
      {!searching && (
        // The same button on the doors and above the open case, so focus stays on it.
        <div
          className={cn(
            'flex justify-center',
            open
              ? 'mb-10'
              : 'pointer-events-none absolute inset-0 z-20 items-end pb-14 *:pointer-events-auto',
          )}
        >
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setState(open ? 'shut' : 'open')}
            className="min-h-11 cursor-pointer rounded-md px-5 font-medium text-[oklch(0.25_0.04_60)] shadow-[0_4px_12px_rgb(0_0_0/0.45),inset_0_1px_0_rgb(255_255_255/0.6)] outline-none hover:brightness-108 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2"
            style={{ background: BRASS }}
          >
            {open ? 'Close the cabinet' : 'Open the cabinet'}
            <span className="sr-only">, {shelf.title}</span>
          </button>
        </div>
      )}
      <Bookcase
        label={label}
        plate={shelf.period}
        books={shelf.books}
        openKey={openKey}
        shut={!open}
      >
        <WoodenDoors open={open} onOpen={() => setState('open')} />
      </Bookcase>
    </div>
  )
}
