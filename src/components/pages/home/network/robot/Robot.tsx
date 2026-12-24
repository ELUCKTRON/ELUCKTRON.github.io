import RobotArms from './RobotArms'
import RobotDrone from './RobotDrone'
import RobotHead from './RobotHead'
import RobotPart from './RobotPart'

/** Hubs of the two wheels. */
const WHEELS = [98, 202]

/** Little network on the chest: layers of dots, every dot joined to the next layer. */
const CHEST = [
  [211, 223, 235],
  [205, 217, 229, 241],
  [217, 229],
].map((ys, layer) => ys.map((y) => ({ x: 128 + layer * 22, y })))

const chestLines = CHEST.slice(0, -1)
  .flatMap((dots, layer) =>
    dots.flatMap((a) => CHEST[layer + 1].map((b) => `M${a.x} ${a.y}L${b.x} ${b.y}`)),
  )
  .join('')

/**
 * Where I'm heading, as a line drawing in a 300 by 480 space. Every need of the robot is one of its
 * parts: eyes, chest network, compass, helping hand, wheels.
 */
export default function Robot() {
  return (
    <g
      fill="url(#robot-skin)"
      stroke="color-mix(in oklab, var(--foreground) 62%, var(--card))"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient
          id="robot-skin"
          gradientUnits="userSpaceOnUse"
          x1="60"
          y1="40"
          x2="240"
          y2="460"
        >
          <stop stopColor="color-mix(in oklab, var(--primary) 26%, var(--card))" />
          <stop offset="0.55" stopColor="var(--card)" />
          <stop offset="1" stopColor="color-mix(in oklab, var(--primary) 12%, var(--card))" />
        </linearGradient>
      </defs>
      <ellipse
        cx="150"
        cy="463"
        rx="118"
        ry="7"
        stroke="none"
        fill="var(--foreground)"
        opacity="0.08"
      />
      <RobotDrone />

      {/* Base and wheels */}
      <path d="M92 404h116c14 0 24 9 27 22l1 6a8 8 0 0 1-8 9H72a8 8 0 0 1-8-9l1-6c3-13 13-22 27-22z" />
      <RobotPart glyph="wheel">
        {WHEELS.map((x) => (
          <g key={x}>
            <circle cx={x} cy="436" r="25" />
            <g className="net-spin">
              <circle cx={x} cy="436" r="15" />
              <path
                d={`M${x} 421v30M${x - 13} 428.5l26 15M${x - 13} 443.5l26-15`}
                strokeWidth="1.5"
              />
            </g>
            <circle cx={x} cy="436" r="4" fill="currentColor" stroke="none" />
          </g>
        ))}
      </RobotPart>
      <path d="M137 340h26l5 64h-36z" />
      <path d="M135.5 362h29M134 383h32" opacity="0.45" />

      {/* Body */}
      <path d="M124 184h52c17 0 29 11 28 27l-7 97c-1.5 21-14 34-33 34h-28c-19 0-31.5-13-33-34l-7-97c-1-16 11-27 28-27z" />
      <path d="M105 262c28 7 62 7 90 0" opacity="0.35" />
      <RobotPart glyph="brain">
        <rect
          x="115"
          y="196"
          width="70"
          height="54"
          rx="13"
          fill="var(--background)"
          strokeWidth="1.5"
        />
        <path d={chestLines} strokeWidth="0.9" className="net-pulse" opacity="0.7" />
        <g fill="currentColor" stroke="none">
          {CHEST.flat().map(({ x, y }) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="2.8" />
          ))}
        </g>
      </RobotPart>
      <RobotPart glyph="compass">
        <circle cx="150" cy="298" r="24" fill="var(--background)" strokeWidth="1.5" />
        <path d="M150 279v4M150 313v4M131 298h4M165 298h4" strokeWidth="1.5" />
        <path
          className="net-needle"
          d="m160 288-6 14-14 6 6-14z"
          fill="currentColor"
          stroke="none"
        />
      </RobotPart>

      <RobotHead />
      <RobotArms />
    </g>
  )
}
