/** Scrolls to the globe when a choice further down the page would change it out of sight. */
export function bringIntoView(stage: HTMLElement | null, still: boolean) {
  if (!stage) return
  const { top, bottom, height } = stage.getBoundingClientRect()
  const visible = Math.min(bottom, window.innerHeight) - Math.max(top, 0)
  if (visible >= height * 0.7) return
  stage.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' })
}
