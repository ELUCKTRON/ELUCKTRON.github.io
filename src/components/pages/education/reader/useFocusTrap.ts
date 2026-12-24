import { useEffect, type RefObject } from 'react'

/** Keeps Tab inside the element and calls `onEscape` (pass a stable function) on Escape. */
export function useFocusTrap(ref: RefObject<HTMLElement | null>, onEscape: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onEscape()
      if (event.key !== 'Tab' || !ref.current) return
      const items = ref.current.querySelectorAll<HTMLElement>('a[href], button, [tabindex="0"]')
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      const inside = ref.current.contains(active)
      if (inside && active !== (event.shiftKey ? first : last)) return
      event.preventDefault()
      const next = event.shiftKey ? last : first
      next?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [ref, onEscape])
}
