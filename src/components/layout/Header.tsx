import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { navSections } from '@/data/sectionsData'
import { profile } from '@/data/profileData'
import { useActiveSection } from '@/hooks/useActiveSection'
import { useSectionNavigation } from '@/hooks/useSectionNavigation'
import ThemeToggle from './ThemeToggle'

const navIds = navSections.map((section) => section.key)

export default function Header() {
  const { pathname } = useLocation()
  const goTo = useSectionNavigation()
  const active = useActiveSection(navIds, pathname === '/')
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

  const select = (id: string) => {
    setOpen(false)
    goTo(id)
  }

  const links = navSections.map((section) => (
    <li key={section.key}>
      <button
        type="button"
        onClick={() => select(section.key)}
        aria-current={active === section.key ? 'true' : undefined}
        className={cn(
          'w-full rounded-sm px-2 py-1.5 text-left text-sm text-muted-foreground underline-offset-[6px] transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
          active === section.key && 'text-foreground underline decoration-primary decoration-1',
        )}
      >
        {section.title}
      </button>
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
        <button
          type="button"
          onClick={() => select('hero')}
          className="rounded-sm font-heading text-lg tracking-tight focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {profile.name}
        </button>

        <div className="flex items-center gap-2">
          <nav aria-label="Sections" className="hidden lg:block">
            <ul className="flex items-center gap-1">{links}</ul>
          </nav>
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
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
          aria-label="Sections"
          className="animate-in border-t border-border fade-in slide-in-from-top-2 lg:hidden"
        >
          <ul className="mx-auto grid max-w-6xl gap-0.5 px-3 py-3">{links}</ul>
        </nav>
      )}
    </header>
  )
}
