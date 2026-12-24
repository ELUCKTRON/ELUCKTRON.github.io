/** Keeps the order and pushes apart what stands too close: down first, then back up from the end. */
export function spread(middles: number[], gap: number, height: number) {
  const placed = [...middles]
  for (let i = 1; i < placed.length; i++) placed[i] = Math.max(placed[i], placed[i - 1] + gap)
  let limit = height - gap / 2
  for (let i = placed.length - 1; i >= 0; i--) {
    placed[i] = Math.min(placed[i], limit)
    limit = placed[i] - gap
  }
  return placed
}
