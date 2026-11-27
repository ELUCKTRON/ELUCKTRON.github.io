import { useEffect, useState } from 'react'

/** Returns the id of the section currently in the upper part of the viewport. */
export function useActiveSection(ids: string[], enabled = true) {
  const [active, setActive] = useState<string>()
  const key = ids.join(',')

  useEffect(() => {
    if (!enabled) {
      setActive(undefined)
      return
    }
    const elements = key
      .split(',')
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null)

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting)
        if (visible.length) setActive(visible[0].target.id)
      },
      // A thin band near the top of the screen decides which section is "current".
      { rootMargin: '-20% 0px -70% 0px' },
    )
    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [key, enabled])

  return active
}
