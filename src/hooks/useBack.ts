import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router'

/**
 * "Back" that behaves like the browser: returns to the previous page and its scroll position
 * (restored by <ScrollRestoration />). Opened directly from a link, it goes to `fallback` instead.
 */
export function useBack(fallback: string) {
  const navigate = useNavigate()
  const location = useLocation()

  return useCallback(() => {
    // The first entry of a visit has the key "default": there is nothing in the app to go back to.
    if (location.key !== 'default') navigate(-1)
    else navigate(fallback)
  }, [location.key, navigate, fallback])
}
