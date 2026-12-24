import { memo, type ComponentType } from 'react'
import { useLocation } from 'react-router'
import { navPages } from '@/data/pagesData'
import type { PageKey } from '@/types/portfolio'
import { activePage, currentOf } from './activePage'
import CvVersionsMenu from './CvVersionsMenu'
import NavItem from './NavItem'
import SlidingIndicator from '@/components/ui/SlidingIndicator'

/** Pages with a small menu next to their link. */
const SUBMENUS: Partial<Record<PageKey, ComponentType>> = { cv: CvVersionsMenu }

interface NavListProps {
  active: string
  exact: boolean
}

const NavList = memo(function NavList({ active, exact }: NavListProps) {
  return (
    <nav aria-label="Main" className="relative hidden @min-[60rem]/bar:block">
      <SlidingIndicator
        index={navPages.findIndex((page) => page.key === active)}
        count={navPages.length}
      />
      {/* Equal columns: the indicator moves by whole widths. */}
      <ul className="grid auto-cols-fr grid-flow-col">
        {navPages.map((page) => {
          const Submenu = SUBMENUS[page.key]
          return (
            <NavItem
              key={page.key}
              page={page}
              current={currentOf(page.key, { key: active, exact })}
            >
              {Submenu && <Submenu />}
            </NavItem>
          )
        })}
      </ul>
    </nav>
  )
})

/** The menu of wide screens. It re-renders only when another page becomes the current one. */
export default function MainNav() {
  const { pathname } = useLocation()
  const { key, exact } = activePage(pathname)
  return <NavList active={key} exact={exact} />
}
