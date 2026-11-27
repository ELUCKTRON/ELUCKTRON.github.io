import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { navPages, pathOf } from '@/data/pagesData'
import { profile } from '@/data/profileData'
import ThemeToggle from './ThemeToggle'

// A clear pill bar: readable links, the current page ringed in gold.
const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'block rounded-full px-4 py-2 text-[0.95rem] font-medium text-foreground/80 transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
    isActive && 'text-foreground ring-2 ring-highlight ring-inset hover:bg-transparent',
  )

export default function Header() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [menuPath, setMenuPath] = useState(pathname)

  // Close the mobile menu on route change (adjusted during render) and on Escape.
  if (menuPath !== pathname) {
    setMenuPath(pathname)
    setOpen(false)
  }
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // Detail pages count as part of their list page (a project page highlights Projects).
  const links = navPages.map((page) => (
    <li key={page.key}>
      <NavLink to={pathOf(page.key)} className={linkClass}>
        {page.title}
      </NavLink>
    </li>
  ))

  return (
    <header className="sticky top-0 z-40 bg-background/85 backdrop-blur-md">
      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('main')?.focus()
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded-sm focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5">
        {/* Home link: ringed in gold on the home page, like the selected menu item. */}
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            cn(
              '-ml-3 rounded-full px-3 py-1.5 font-heading text-lg tracking-tight transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
              isActive && 'ring-2 ring-highlight ring-inset hover:bg-transparent',
            )
          }
        >
          {profile.name}
        </NavLink>

        <div className="flex items-center gap-2">
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1 rounded-full border border-border bg-card/70 p-1 shadow-sm">
              {links}
            </ul>
          </nav>
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Main"
          className="animate-in border-t border-border fade-in slide-in-from-top-2 md:hidden"
        >
          <ul className="mx-auto grid max-w-6xl gap-1 px-3 py-3">{links}</ul>
        </nav>
      )}
    </header>
  )
}
