import { useEffect, useState, type RefObject } from 'react'

/** True once the element has come into view, or lies above it already; and from then on. */
export function useShown(ref: RefObject<HTMLElement | null>) {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (shown || !element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) setShown(true)
      },
      // A little way in, so the rise happens where it is seen.
      { rootMargin: '0px 0px -12% 0px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, shown])
  return shown
}
