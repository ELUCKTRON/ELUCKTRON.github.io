import { motion, useTransform, type MotionValue } from 'motion/react'
import SpineFace from '../shelf/SpineFace'
import BookCover from './BookCover'
import { spineScale, travelTransform, turnTransform, type FlightPath } from './flight'

interface FlyingBookProps {
  path: FlightPath
  /** 0 on the shelf, 1 in the middle of the screen. */
  flight: MotionValue<number>
  title: string
  shelfTitle: string
  color: string
  done: boolean
  starred: boolean
}

/**
 * The book in the air: a box with two printed sides. It leaves the shelf spine first and turns its
 * cover to the reader on the way. The spine is laid out at shelf size and scaled up, the cover at
 * full size, so each side is pixel-equal to what it replaces. Only transforms are animated.
 */
export default function FlyingBook({
  path,
  flight,
  title,
  shelfTitle,
  color,
  done,
  starred,
}: FlyingBookProps) {
  const travel = useTransform(flight, (t) => travelTransform(path, t))
  const turn = useTransform(flight, (t) => turnTransform(path, t))
  const { spine, cover } = path
  const scale = spineScale(path)
  const thickness = spine.width / scale

  return (
    <motion.div aria-hidden="true" className="fixed" style={{ ...cover, transform: travel }}>
      <div className="size-full" style={{ perspective: 1800 }}>
        <motion.div
          className="relative size-full"
          style={{ transform: turn, transformStyle: 'preserve-3d' }}
        >
          <div
            className="absolute inset-0 backface-hidden"
            style={{ transform: `translateZ(${thickness / 2}px)` }}
          >
            <BookCover title={title} shelfTitle={shelfTitle} color={color} />
          </div>
          <div
            className="absolute backface-hidden"
            style={{
              width: spine.width,
              height: spine.height,
              left: (cover.width - spine.width) / 2,
              top: (cover.height - spine.height) / 2,
              transform: `rotateY(-90deg) translateZ(${cover.width / 2}px) scale(${1 / scale})`,
            }}
          >
            <SpineFace title={title} color={color} done={done} starred={starred} />
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
