/**
 * One JSON-backed content source. The jsonContent plugin reads `files` (paths from the project root),
 * passes the parsed JSON to `build`, checks the copy rules, and serves the result as
 * `virtual:content/<id>`. Each source is its own module, so a page only loads the data it shows.
 */
export interface ContentSource<T> {
  id: string
  files: Record<string, string>
  /** Raw JSON by file key -> validated, typed value. Throw with a clear message on a problem. */
  build(raw: Record<string, unknown>): T
  /** 'error' stops the build (own copy); 'warn' only reports (text synced from another repo). */
  copyRules: 'error' | 'warn'
}
