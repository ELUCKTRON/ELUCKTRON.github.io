import type { LabelAnchor } from './anchors.ts'
import { project } from './camera.ts'
import type { View } from './view.ts'

/** Space kept between a label and the screen edge, the photo and the text. */
const GAP = 8

/** The number in a label climbs to its true value, which `data-count` keeps. */
function showCount(label: HTMLElement, progress: number) {
  const number = label.querySelector<HTMLElement>('[data-count]')
  if (!number) return
  const text = Math.round(progress * Number(number.dataset.count)).toLocaleString('en')
  if (number.textContent !== text) number.textContent = text
}

/**
 * Moves the DOM labels to their shapes and lets their numbers climb. A label that would cover the
 * text stays hidden.
 */
export function placeLabels(
  labels: HTMLCollection,
  anchors: LabelAnchor[],
  matrix: Float32Array,
  { lens, photoHalf, textBox }: View,
  locks: number[],
  counts: number[],
) {
  anchors.forEach(({ point, placement }, i) => {
    const label = labels[i]
    if (!(label instanceof HTMLElement)) return
    const pixel = project(matrix, lens, point)
    const lock = locks[i] ?? 0
    // Transforms never dirty the layout, so reading the size here is free. 0: hidden by CSS.
    const { offsetWidth: width, offsetHeight: height } = label
    if (!pixel || !lock || !width) {
      label.style.opacity = '0'
      return
    }

    let { x } = pixel
    let top = pixel.y - height / 2
    if (placement === 'above') {
      top = pixel.y - height - GAP
      const side = x < lens.centerX ? -1 : 1
      const nearest = photoHalf + GAP + width / 2
      x = lens.centerX + side * Math.max(Math.abs(x - lens.centerX), nearest)
    }
    const left = Math.min(lens.width - width - GAP, Math.max(GAP, x - width / 2))
    const covers =
      top < textBox.y + textBox.height + GAP &&
      left < textBox.x + textBox.width + GAP &&
      left + width > textBox.x - GAP
    showCount(label, counts[i] ?? 1)
    label.style.opacity = covers ? '0' : String(lock)
    label.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`
  })
}
