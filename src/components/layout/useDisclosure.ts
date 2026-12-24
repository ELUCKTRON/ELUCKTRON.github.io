import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'

/**
 * Open state of a small menu. It closes on navigation, on Escape (focus returns to the trigger)
 * and when focus or a press lands outside `rootRef`.
 */
export function useDisclosure() {
  // Remember where it was opened: any navigation has a new key, so the menu is closed there.
  const { key } = useLocation()
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const open = openedAt === key
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const close = () => setOpenedAt(null)
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      close()
      triggerRef.current?.focus()
    }
    const onOutside = (event: Event) => {
      if (!rootRef.current?.contains(event.target as Node)) close()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onOutside)
    document.addEventListener('focusin', onOutside)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onOutside)
      document.removeEventListener('focusin', onOutside)
      // Forget the place, so coming Back to it does not reopen the menu.
      close()
    }
  }, [open])

  return { open, toggle: () => setOpenedAt(open ? null : key), rootRef, triggerRef }
}
