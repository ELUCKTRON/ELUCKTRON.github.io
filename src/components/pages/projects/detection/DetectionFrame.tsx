import { useEffect, useRef, type RefObject } from 'react'
import { DetectionLock } from './DetectionLock'
import './detection.css'

interface DetectionFrameProps {
  /** The `relative` box that holds this frame and the [data-detect] items. */
  root: RefObject<HTMLElement | null>
  /** Changes when the items change, so the frame can follow its target. */
  order: string
}

/** The frame that locks onto the project being looked at. The cards already show the same facts. */
export default function DetectionFrame({ root, order }: DetectionFrameProps) {
  const overlay = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const lock = useRef<DetectionLock>(undefined)

  useEffect(() => {
    if (!root.current || !overlay.current || !label.current) return
    const current = new DetectionLock(root.current, overlay.current, label.current)
    lock.current = current
    return () => current.destroy()
  }, [root])

  useEffect(() => lock.current?.watch(), [order])

  return (
    <div ref={overlay} aria-hidden="true" className="detection">
      <span className="detection-corner" />
      <span className="detection-corner" />
      <span className="detection-corner" />
      <span className="detection-corner" />
      <span
        ref={label}
        className="detection-label rounded-sm bg-highlight px-1.5 py-0.5 font-mono text-[11px] leading-4 whitespace-nowrap text-white dark:text-highlight-foreground"
      />
    </div>
  )
}
