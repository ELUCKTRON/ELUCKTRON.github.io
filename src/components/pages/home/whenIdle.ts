/** Runs `start` once the browser has nothing urgent to do. Returns the function that cancels it. */
export function whenIdle(start: () => void, timeout = 600) {
  // Safari has no requestIdleCallback.
  if (typeof window.requestIdleCallback !== 'function') {
    const timer = setTimeout(start, 200)
    return () => clearTimeout(timer)
  }
  const request = window.requestIdleCallback(start, { timeout })
  return () => window.cancelIdleCallback(request)
}
