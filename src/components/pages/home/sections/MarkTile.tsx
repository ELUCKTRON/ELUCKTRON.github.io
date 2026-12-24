import { useId, type ReactNode } from 'react'

interface MarkTileProps {
  /** Colours of the tile, top left to bottom right. */
  from: string
  to: string
  children: ReactNode
}

/** A glossy rounded tile for a mark, like an app icon. The drawing area is 96 x 96. */
export default function MarkTile({ from, to, children }: MarkTileProps) {
  const id = useId()
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" className="follow-mark size-16 shrink-0 sm:size-20">
      <linearGradient id={`${id}-tile`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={from} />
        <stop offset="1" stopColor={to} />
      </linearGradient>
      <linearGradient id={`${id}-gloss`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.34" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <rect width="96" height="96" rx="23" fill={`url(#${id}-tile)`} />
      {children}
      <path
        d="M0 23A23 23 0 0 1 23 0H73A23 23 0 0 1 96 23V34C66 46 30 46 0 34Z"
        fill={`url(#${id}-gloss)`}
        opacity="0.55"
      />
      <rect
        x="0.75"
        y="0.75"
        width="94.5"
        height="94.5"
        rx="22.25"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
    </svg>
  )
}
