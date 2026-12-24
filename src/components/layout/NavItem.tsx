import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import { pathOf } from '@/data/pagesData'
import type { Page } from '@/types/portfolio'

interface NavItemProps {
  page: Page
  /** "page": it is open. "true": one of its detail pages is. */
  current?: 'page' | 'true'
  className?: string
  /** Extra control next to the link, e.g. a small menu. */
  children?: ReactNode
}

export default function NavItem({ page, current, className, children }: NavItemProps) {
  return (
    <li className="relative">
      <Link
        to={pathOf(page.key)}
        aria-current={current}
        className={cn(
          'block rounded-full px-2.5 py-2 text-center text-sm font-medium text-foreground/80 transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
          current && 'text-foreground',
          className,
        )}
      >
        {page.title}
      </Link>
      {children}
    </li>
  )
}
