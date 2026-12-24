/** A small drone beside the robot: scenery, always hovering a little. */
export default function RobotDrone() {
  return (
    <g className="net-hover" strokeWidth="1.5">
      <path d="M232 40l-10-8M268 40l10-8" fill="none" />
      <ellipse cx="221" cy="28" rx="17" ry="3.5" />
      <ellipse cx="279" cy="28" rx="17" ry="3.5" />
      <path d="M238 34h24c8 0 12 4 12 9s-4 9-12 9h-24c-8 0-12-4-12-9s4-9 12-9z" />
      <circle cx="250" cy="56" r="6.5" />
      <circle cx="250" cy="56" r="2" fill="currentColor" stroke="none" />
    </g>
  )
}
