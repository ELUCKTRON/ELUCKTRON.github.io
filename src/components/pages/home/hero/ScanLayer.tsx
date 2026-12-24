import ScanControls from './ScanControls'
import ScanLabel from './ScanLabel'
import { useScanPlayer, type ScanElements } from './useScanPlayer'

export type ScanLayerProps = ScanElements

/** Canvas behind the hero's text, with labels and controls in front of it. */
export default function ScanLayer(props: ScanLayerProps) {
  const { canvas, labels, caption, summary, done, scanAgain } = useScanPlayer(props)

  return (
    <>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      {/* The player moves these; the summary below says the same in one sentence. */}
      <ul ref={labels} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
        {summary?.shapes.map((shape, index) => (
          <ScanLabel key={index} shape={shape} index={index} />
        ))}
      </ul>
      <div ref={caption} className="absolute inset-x-0 bottom-0 z-20 px-5 pt-2 pb-5">
        {summary && <ScanControls summary={summary} done={done} onScanAgain={scanAgain} />}
      </div>
    </>
  )
}
