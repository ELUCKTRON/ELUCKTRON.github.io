import { useEffect } from 'react'
import { profile } from '@/data/profileData'

const SITE = profile.name

/** Sets the browser tab title while the page is shown. */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE}` : SITE
    return () => {
      document.title = SITE
    }
  }, [title])
}
