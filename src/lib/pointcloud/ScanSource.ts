import type { ScanOptions } from './scene.ts'
import { takeScan, type ScanReport } from './takeScan.ts'

/**
 * Takes scans in a Web Worker, so the page never stutters. When a worker cannot start (old
 * browser, blocked script) the same code runs on the main thread. A new request replaces the old.
 */
export class ScanSource {
  private readonly onReport: (report: ScanReport) => void
  private worker: Worker | null = null
  private waiting: ScanOptions | null = null
  /** Requests the worker has not answered yet; only the answer to the last one counts. */
  private pending = 0
  private timer = 0

  constructor(onReport: (report: ScanReport) => void) {
    this.onReport = onReport
    try {
      this.worker = new Worker(new URL('./scan.worker.ts', import.meta.url), { type: 'module' })
      this.worker.addEventListener('message', ({ data }: MessageEvent<ScanReport>) => {
        this.pending--
        if (this.pending > 0) return
        this.waiting = null
        this.onReport(data)
      })
      this.worker.addEventListener('error', () => this.fallBack())
    } catch {
      this.worker = null
    }
  }

  request(options: ScanOptions) {
    this.waiting = options
    if (this.worker) {
      this.pending++
      this.worker.postMessage(options)
    } else {
      this.runHere()
    }
  }

  dispose() {
    clearTimeout(this.timer)
    this.worker?.terminate()
    this.worker = null
  }

  private fallBack() {
    this.worker?.terminate()
    this.worker = null
    this.runHere()
  }

  private runHere() {
    clearTimeout(this.timer)
    this.timer = window.setTimeout(() => {
      const options = this.waiting
      this.waiting = null
      if (options) this.onReport(takeScan(options))
    })
  }
}
