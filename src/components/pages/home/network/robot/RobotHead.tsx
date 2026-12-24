import { network } from '@/data/networkData'
import { useSelectionValue } from '../selection'
import RobotPart from './RobotPart'

/** Eyes turn to the selected node; with the whole robot selected they look at the visitor. */
function gazeAt(title: string) {
  const layer = network.layers
    .slice(0, 3)
    .find((nodes) => nodes.some((node) => node.title === title))
  if (!layer) return 'translate(0, 0)'
  const down = layer.findIndex((node) => node.title === title) / Math.max(1, layer.length - 1)
  return `translate(-11px, ${-5 + down * 12}px)`
}

export default function RobotHead() {
  const gaze = useSelectionValue((selection) => gazeAt(selection.current()))
  return (
    <>
      <path d="M140 146h20v38h-20z" />
      <path d="M140 160h20M140 171h20" opacity="0.45" />
      <path d="M90 90h-4a8 8 0 0 0-8 8v14a8 8 0 0 0 8 8h4M210 90h4a8 8 0 0 1 8 8v14a8 8 0 0 1-8 8h-4" />
      <path d="M150 62c44 0 62 14 62 43s-18 44-62 44-62-15-62-44 18-43 62-43z" />
      <path d="M126 65.5c14 5 34 5 48 0" opacity="0.35" />
      <RobotPart glyph="eye">
        <path
          d="M150 80c36 0 50 7 50 26s-14 27-50 27-50-8-50-27 14-26 50-26z"
          fill="var(--background)"
          strokeWidth="1.5"
        />
        <g className="transition-transform duration-500 ease-out" style={{ transform: gaze }}>
          <g className="net-blink" fill="currentColor" stroke="none">
            <rect x="125" y="97" width="11" height="19" rx="5.5" />
            <rect x="164" y="97" width="11" height="19" rx="5.5" />
          </g>
        </g>
      </RobotPart>
    </>
  )
}
