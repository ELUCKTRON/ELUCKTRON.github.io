import RobotPart from './RobotPart'

const ARM = { left: 'M96 212 70 286 40 345', right: 'M204 212 234 268 224 322' }

/** A tube with an outline: a wide line in the outline colour under a narrower one in the fill. */
function Tube({ d }: { d: string }) {
  return (
    <>
      <path d={d} fill="none" strokeWidth="16" />
      <path d={d} fill="none" strokeWidth="12" stroke="var(--card)" />
    </>
  )
}

/** One arm at rest, one bringing a coffee: the café is part of the story. */
export default function RobotArms() {
  return (
    <>
      <Tube d={ARM.right} />
      <circle cx="234" cy="268" r="9" />
      <path d="M216 325c-7 10-6 20 1 27M233 325c7 10 6 20-1 27" fill="none" strokeWidth="3" />
      <circle cx="204" cy="212" r="13" />
      <Tube d={ARM.left} />
      <circle cx="70" cy="286" r="9" />
      <circle cx="96" cy="212" r="13" />
      <RobotPart glyph="hand">
        <g transform="translate(0 24)">
          <path d="M6 331h54" strokeWidth="4" />
          <path d="M16 297h32v17a13 13 0 0 1-13 13h-6a13 13 0 0 1-13-13z" />
          <path d="M16 302h-3a6.5 6.5 0 0 0 0 13h3.5" fill="none" />
          <path
            className="net-pulse"
            d="M26 289c-5-5 4-8 0-14M38 289c-5-5 4-8 0-14"
            fill="none"
            strokeWidth="1.7"
          />
        </g>
      </RobotPart>
    </>
  )
}
