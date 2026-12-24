export interface Offset {
  x: number
  y: number
}

/** Place of `element` inside `root` from the layout, so running transforms do not disturb it. */
export function offsetWithin(root: HTMLElement, element: HTMLElement): Offset {
  let x = 0
  let y = 0
  let node: HTMLElement | null = element
  while (node && node !== root) {
    x += node.offsetLeft
    y += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  return { x, y }
}
