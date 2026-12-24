import { useEffect } from 'react'

/** Names the page while it prints: browsers suggest the title as the PDF's file name. */
export function usePrintTitle(title: string) {
  useEffect(() => {
    let previous: string | undefined
    const restore = () => {
      if (previous !== undefined) document.title = previous
      previous = undefined
    }
    const rename = () => {
      previous ??= document.title
      // A slash would cut the file name.
      document.title = title.replaceAll('/', '')
    }
    window.addEventListener('beforeprint', rename)
    window.addEventListener('afterprint', restore)
    return () => {
      restore()
      window.removeEventListener('beforeprint', rename)
      window.removeEventListener('afterprint', restore)
    }
  }, [title])
}
