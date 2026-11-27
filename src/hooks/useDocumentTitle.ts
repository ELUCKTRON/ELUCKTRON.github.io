import { useEffect } from 'react'

const SITE = 'Saeed Khanloo'

/** Sets the browser tab title while the page is shown. */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE}` : SITE
    return () => {
      document.title = SITE
    }
  }, [title])
}
