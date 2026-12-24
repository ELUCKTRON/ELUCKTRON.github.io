/** Width divided by height, from a shape such as "1108/1600" or "16/9". */
export function ratioOf(shape: string) {
  const [width, height] = shape.split('/').map(Number)
  return width / height
}
