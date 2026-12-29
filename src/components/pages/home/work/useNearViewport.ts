import { useEffect, useState, type RefObject } from 'react'
import { takeTurn } from '@/lib/pointcloud/sceneTurn'
import { whenIdle } from '../whenIdle'

/** True from the moment the element comes within `margin` of the screen, and from then on. */
export function useNearViewport(ref: RefObject<HTMLElement | null>, margin = '400px') {
  const [near, setNear] = useState(false)
  useEffect(() => {
    if (near || !ref.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true)
      },
      { rootMargin: margin },
    )
    // On a laptop the element starts just below the fold: the hero and its text load first.
    const element = ref.current
    const cancel = whenIdle(() => observer.observe(element), 2500)
    return () => {
      cancel()
      observer.disconnect()
    }
  }, [ref, near, margin])
  return near
}

/** Holds the page's WebGL turn while the element is in view, so the finished hero stands still. */
export function useSceneTurn(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!ref.current) return
    let release: (() => void) | undefined
    const give = () => {
      release?.()
      release = undefined
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) release ??= takeTurn()
      else give()
    })
    observer.observe(ref.current)
    return () => {
      observer.disconnect()
      give()
    }
  }, [ref])
}
