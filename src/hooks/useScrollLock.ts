import { useLayoutEffect } from 'react'

/** Holds the page still. The scrollbar's width is kept, so nothing on the page moves sideways. */
export function useScrollLock() {
  useLayoutEffect(() => {
    const { body, documentElement } = document
    const { overflow, paddingRight } = body.style
    const scrollbar = window.innerWidth - documentElement.clientWidth
    body.style.overflow = 'hidden'
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`
    return () => {
      body.style.overflow = overflow
      body.style.paddingRight = paddingRight
    }
  }, [])
}
