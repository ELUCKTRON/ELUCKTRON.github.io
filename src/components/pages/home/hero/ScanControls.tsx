import { RotateCw } from 'lucide-react'
import { memo, useState, type CSSProperties } from 'react'
import { Button } from '@/components/ui/button'
import type { FoundShape, ScanSummary } from './useScanPlayer'

interface ScanControlsProps {
  summary: ScanSummary
  done: boolean
  onScanAgain: () => void
}

const count = (value: number) => value.toLocaleString('en')

function describe(shapes: FoundShape[]) {
  const planes = shapes.filter((shape) => shape.kind === 'plane').length
  const spheres = shapes.length - planes
  return `${planes} planes and ${spheres} sphere${spheres === 1 ? '' : 's'}`
}

/** What the scan found, and a button to take a new one. */
function ScanControls({ summary, done, onScanAgain }: ScanControlsProps) {
  const { points, shapes, unassigned } = summary
  // Counts the clicks: each one turns the icon once more and sends a new ping.
  const [clicks, setClicks] = useState(0)
  const scanAgain = () => {
    setClicks((count) => count + 1)
    onScanAgain()
  }
  return (
    <div className="flex flex-col items-center justify-center gap-x-4 gap-y-2 text-center text-[13px] text-foreground/85 lg:flex-row">
      <p className="max-w-md text-balance lg:max-w-none">
        {done
          ? `Multi-model RANSAC found ${describe(shapes)} in ${count(points)} points and left ${count(unassigned)} over. `
          : `Multi-model RANSAC is looking for shapes in ${count(points)} points. `}
        Simulated scan, fitted live in your browser.
      </p>
      <span className="relative inline-flex">
        {clicks > 0 && <span key={clicks} aria-hidden="true" className="scan-ping" />}
        <Button
          variant="outline"
          size="sm"
          onClick={scanAgain}
          data-scanning={done ? undefined : ''}
          style={{ '--turns': clicks } as CSSProperties}
          className="scan-button h-9 rounded-full border-highlight/45 px-4 text-[13px] hover:border-highlight active:scale-[0.97] dark:border-highlight/45 dark:hover:border-highlight [&_svg]:text-highlight"
        >
          <RotateCw aria-hidden="true" />
          Scan again
        </Button>
      </span>
    </div>
  )
}

export default memo(ScanControls)
