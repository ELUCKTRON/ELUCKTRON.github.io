import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router'

/** Router state that asks HomePage to scroll to a section after navigating back to it. */
export interface ScrollState {
  scrollTo?: string
}

export function scrollToSection(id: string) {
  const target = id === 'hero' ? document.body : document.getElementById(id)
  if (id === 'hero') window.scrollTo({ top: 0 })
  else target?.scrollIntoView()
  // Move keyboard focus with the scroll, so Tab continues from the section.
  const heading = document.getElementById(`${id}-title`)
  heading?.focus({ preventScroll: true })
}

/**
 * Hash routing owns the URL hash, so section links cannot be plain #anchors.
 * On the home page this scrolls; elsewhere it goes home first and scrolls after render.
 */
export function useSectionNavigation() {
  const location = useLocation()
  const navigate = useNavigate()

  return useCallback(
    (id: string) => {
      if (location.pathname === '/') scrollToSection(id)
      else navigate('/', { state: { scrollTo: id } satisfies ScrollState })
    },
    [location.pathname, navigate],
  )
}
