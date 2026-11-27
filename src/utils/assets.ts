/** Public URL of a file in public/assets/. */
export function assetUrl(path: string) {
  return `${import.meta.env.BASE_URL}assets/${path}`
}
