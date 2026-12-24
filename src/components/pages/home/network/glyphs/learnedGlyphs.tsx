/** The corners of a turned cube, and points on its edges: nearer points are larger. */
const CLOUD: [number, number, number][] = [
  [12, 3, 0.9],
  [4, 7.5, 1.1],
  [20, 7.5, 1.1],
  [12, 12, 1.6],
  [4, 16.5, 1.1],
  [20, 16.5, 1.1],
  [12, 21, 1.6],
  [8, 9.8, 0.8],
  [16, 9.8, 0.8],
  [12, 16.5, 0.8],
  [8, 18.7, 0.8],
  [16, 18.7, 0.8],
  [8, 5.3, 0.6],
  [16, 5.3, 0.6],
  [4, 12, 0.7],
  [20, 12, 0.7],
]

/** One token (bottom) attending to four others, each with its own weight. */
const ATTENTION = [
  { x: 3.5, width: 0.6 },
  { x: 9, width: 2.2 },
  { x: 15, width: 0.9 },
  { x: 20.5, width: 1.5 },
]

/** What I learned: 24 by 24 line drawings in the current colour. */
export const learnedGlyphs = {
  radar: (
    <>
      <circle cx="5" cy="19" r="1.5" fill="currentColor" />
      <path d="M5 13.5a5.5 5.5 0 0 1 5.5 5.5" />
      <path className="net-pulse" d="M5 9a10 10 0 0 1 10 10M5 4.5A14.5 14.5 0 0 1 19.5 19" />
    </>
  ),
  cloud: (
    <g fill="currentColor" stroke="none">
      {CLOUD.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} className={r < 1 ? 'net-pulse' : undefined} />
      ))}
    </g>
  ),
  kernel: (
    <>
      <path
        d="M3 3h18v18H3zM6.6 3v18M10.2 3v18M13.8 3v18M17.4 3v18M3 6.6h18M3 10.2h18M3 13.8h18M3 17.4h18"
        strokeWidth="0.7"
        opacity="0.6"
      />
      <path
        className="net-kernel"
        d="M3 3h10.8v10.8H3z"
        fill="currentColor"
        fillOpacity="0.35"
        strokeWidth="1.7"
      />
    </>
  ),
  attention: (
    <>
      {ATTENTION.map(({ x, width }) => (
        <path key={x} d={`M12 19 ${x} 5`} strokeWidth={width} className="net-pulse" />
      ))}
      <g fill="currentColor" stroke="none">
        {ATTENTION.map(({ x }) => (
          <circle key={x} cx={x} cy="5" r="1.7" />
        ))}
        <circle cx="12" cy="19" r="2.3" />
      </g>
    </>
  ),
  tree: (
    <>
      <path d="M12 4 6.5 11.5M6.5 11.5 4 19.5M6.5 11.5 10 19.5M17.5 11.5 20 19.5" opacity="0.5" />
      <path className="net-pulse" d="m12 4 5.5 7.5-3 8" strokeWidth="2" />
      <g fill="currentColor" stroke="none">
        <circle cx="12" cy="4" r="1.8" />
        <circle cx="6.5" cy="11.5" r="1.3" />
        <circle cx="17.5" cy="11.5" r="1.8" />
        <circle cx="4" cy="19.5" r="1.3" />
        <circle cx="9.8" cy="19.5" r="1.3" />
        <circle cx="14.5" cy="19.5" r="1.8" />
        <circle cx="20" cy="19.5" r="1.3" />
      </g>
    </>
  ),
  check: (
    <>
      <path d="M12 3 19.5 6v5.5c0 4.8-3.2 7.7-7.5 9.5-4.3-1.8-7.5-4.7-7.5-9.5V6z" />
      <path className="net-pulse" d="m8.5 12 2.5 2.5 4.5-5" strokeWidth="1.9" />
    </>
  ),
  people: (
    <>
      <circle cx="7.5" cy="9" r="2.7" />
      <path d="M2.5 19.5c0-3.3 2-5.5 5-5.5s5 2.2 5 5.5" />
      <circle cx="17" cy="10" r="2.3" />
      <path d="M15.5 14.8c3.5-1 6 1.2 6 4.7" />
      <path className="net-pulse" d="M11 5.5c1.2.5 2 1.4 2.3 2.6M12 2.7c2 .7 3.5 2.3 4 4.2" />
    </>
  ),
  motor: (
    <>
      <circle cx="12" cy="12" r="9" />
      <g className="net-spin">
        <circle cx="12" cy="12" r="5.5" strokeDasharray="4.2 1.56" strokeWidth="2.6" />
      </g>
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
    </>
  ),
}
