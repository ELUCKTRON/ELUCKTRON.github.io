import { animate, useMotionValue } from 'motion/react'
import { useCallback, useLayoutEffect, useState, type RefObject } from 'react'
import { useReducedMotion } from '@/hooks/useMediaQuery'
import { boxOf, type Box } from '../geometry'
import type { FlightPath } from './flight'

export type Stage = 'flyIn' | 'open' | 'closing' | 'flyOut'

/** The same timing both ways, so the book returns exactly as it came. */
const FLIGHT = { duration: 0.75, ease: [0.45, 0, 0.15, 1] } as const
const COVER = { duration: 0.65, ease: [0.4, 0, 0.2, 1] } as const

interface BookFlightOptions {
  /** Where the spine stood when it was clicked. */
  from: Box
  /** Where its empty slot is now. */
  getSlot: () => Box | undefined
  /** The closed cover in the middle of the screen. */
  coverRef: RefObject<HTMLElement | null>
  onClosed: () => void
}

/**
 * Runs the stages of reading a book: fly in, open, close the cover, fly back. Two motion values
 * carry all movement, so React renders once per stage and never per frame. Closing during the
 * flight turns the book around where it is.
 */
export function useBookFlight({ from, getSlot, coverRef, onClosed }: BookFlightOptions) {
  const reduced = useReducedMotion()
  const [storedStage, setStage] = useState<Stage>('flyIn')
  // Without motion there is no flight: the book is open at once.
  const stage = reduced && storedStage === 'flyIn' ? 'open' : storedStage
  const [path, setPath] = useState<FlightPath>()
  /** 0 on the shelf, 1 in the middle. */
  const flight = useMotionValue(reduced ? 1 : 0)
  /** 0 cover closed, 1 cover open. */
  const cover = useMotionValue(reduced ? 1 : 0)

  useLayoutEffect(() => {
    const opening = stage === 'flyIn' || stage === 'open'
    if (reduced) {
      flight.jump(1)
      cover.jump(1)
      if (!opening) onClosed()
      return
    }

    if (stage === 'open' || stage === 'closing') {
      const turning = animate(cover, opening ? 1 : 0, {
        ...COVER,
        onComplete: () => stage === 'closing' && setStage('flyOut'),
      })
      return () => turning.stop()
    }

    // Both flights measure first: the window may have changed size while the book was open.
    const spine = opening ? from : getSlot()
    if (!spine || !coverRef.current) {
      onClosed()
      return
    }
    setPath({ spine, cover: boxOf(coverRef.current.getBoundingClientRect()) })
    const flying = animate(flight, opening ? 1 : 0, {
      ...FLIGHT,
      onComplete: () => (opening ? setStage('open') : onClosed()),
    })
    return () => flying.stop()
  }, [stage, reduced, from, getSlot, coverRef, onClosed, flight, cover])

  const close = useCallback(() => {
    setStage((now) => (now === 'open' ? 'closing' : now === 'flyIn' ? 'flyOut' : now))
  }, [])

  return { stage, path, flight, cover, close }
}
