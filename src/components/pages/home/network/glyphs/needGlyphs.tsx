/** What a robot needs, and the robot itself: 24 by 24 line drawings in the current colour. */
export const needGlyphs = {
  eye: (
    <>
      <path d="M2.5 12c2.5-4.3 5.7-6.5 9.5-6.5s7 2.2 9.5 6.5c-2.5 4.3-5.7 6.5-9.5 6.5S5 16.3 2.5 12z" />
      <circle className="net-pulse" cx="12" cy="12" r="3" fill="currentColor" />
    </>
  ),
  brain: (
    <>
      <path
        className="net-pulse"
        d="M4 8l8-3.5M4 8l8 7.5M4 8l8 4M4 16l8-11.5M4 16l8-4M4 16l8 3.5M12 4.5l8 7.5M12 12h8M12 19.5l8-7.5"
        strokeWidth="1"
      />
      <g fill="currentColor" stroke="none">
        <circle cx="4" cy="8" r="2" />
        <circle cx="4" cy="16" r="2" />
        <circle cx="12" cy="4.5" r="2" />
        <circle cx="12" cy="12" r="2" />
        <circle cx="12" cy="19.5" r="2" />
        <circle cx="20" cy="12" r="2.3" />
      </g>
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path className="net-needle" d="m16 8-2.5 5.5L8 16l2.5-5.5z" fill="currentColor" />
    </>
  ),
  hand: (
    <>
      <path d="M3 13.5h3.5l3-1.5h3.5c2 0 2 2.5 0 2.5H10M13.5 14.5l5-2c1.8-.7 2.8 1.2 1.3 2.3L14 19H8l-2-1.5H3z" />
      <path
        className="net-pulse"
        d="M14.5 9.5c-2-1.5-3.2-2.5-3.2-4a1.7 1.7 0 0 1 3.2-.8 1.7 1.7 0 0 1 3.2.8c0 1.5-1.2 2.5-3.2 4z"
        fill="currentColor"
      />
    </>
  ),
  wheel: (
    <>
      <circle cx="12" cy="12" r="9" />
      <g className="net-spin">
        <circle cx="12" cy="12" r="5.5" />
        <path d="M12 6.5v11M7.24 9.25l9.52 5.5M7.24 14.75l9.52-5.5" />
      </g>
    </>
  ),
  robot: (
    <>
      <rect x="4" y="7" width="16" height="12" rx="5" />
      <path d="M12 7V4M9 12v2M15 12v2" />
    </>
  ),
}
