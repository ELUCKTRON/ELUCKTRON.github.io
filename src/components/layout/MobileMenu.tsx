import { Menu, X } from 'lucide-react'
import { useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { navPages } from '@/data/pagesData'
import { activePage, currentOf } from './activePage'
import NavItem from './NavItem'
import { useDisclosure } from './useDisclosure'

/** The menu of phones and tablets: a button in the bar, a panel hanging below it. */
export default function MobileMenu() {
  const { pathname } = useLocation()
  const { open, toggle, rootRef, triggerRef } = useDisclosure()
  const active = activePage(pathname)

  return (
    <div ref={rootRef} className="@min-[62rem]/bar:hidden">
      <Button
        ref={triggerRef}
        variant="ghost"
        size="icon-lg"
        className="size-[min(2.25rem,12cqw)] rounded-full"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? 'Close menu' : 'Open menu'}
      >
        {open ? <X /> : <Menu />}
      </Button>
      <nav id="mobile-nav" aria-label="Main" hidden={!open}>
        {open && (
          <ul className="absolute inset-x-0 top-full mt-2 grid max-h-[70dvh] overflow-y-auto overscroll-contain grid-cols-[repeat(auto-fit,minmax(min(100%,7.5rem),1fr))] gap-1 rounded-3xl border border-border bg-popover p-2 shadow-2xl motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:slide-in-from-top-2">
            {navPages.map((page) => (
              <NavItem
                key={page.key}
                page={page}
                current={currentOf(page.key, active)}
                className={
                  page.key === active.key
                    ? 'bg-highlight/12 py-3 ring-1 ring-highlight/70 ring-inset'
                    : 'py-3 hover:bg-accent'
                }
              />
            ))}
          </ul>
        )}
      </nav>
    </div>
  )
}
