/** Dark theme: covers sit back until the project is looked at. Goes over the cover in a `group`. */
export default function CoverShade() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden bg-background/30 transition-opacity duration-300 group-focus-within:opacity-0 group-hover:opacity-0 dark:block pointer-coarse:opacity-0"
    />
  )
}
