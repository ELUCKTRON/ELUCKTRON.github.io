import { useEffect, useRef } from 'react'

/**
 * Following a link that disappears with its page (or with the phone menu) drops the keyboard focus
 * to the top of the document. This gives it to <main>, without scrolling. Focus that is still
 * somewhere stays there, and the first page of a visit is left alone.
 */
export function useMainFocus(pathname: string) {
  const last = useRef(pathname)

  useEffect(() => {
    if (last.current === pathname) return
    last.current = pathname
    const { activeElement, body } = document
    if (activeElement && activeElement !== body) return
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname])
}
