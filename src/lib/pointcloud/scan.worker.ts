import type { ScanOptions } from './scene.ts'
import { takeScan } from './takeScan.ts'

/** Runs scans off the main thread. The point arrays are handed over, not copied. */
addEventListener('message', ({ data }: MessageEvent<ScanOptions>) => {
  const report = takeScan(data)
  const { scan, result } = report
  postMessage(report, {
    transfer: [scan.positions.buffer, scan.angles.buffer, result.labels.buffer],
  })
})
