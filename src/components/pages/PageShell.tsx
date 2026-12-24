import type { ReactNode } from 'react'
import { useDocumentTitle } from '@/components/layout/useDocumentTitle'
import type { Page } from '@/types/portfolio'

interface PageShellProps {
  page: Page
  children: ReactNode
}

/**
 * Common frame of a page: the page column. The menu already shows which page is open, so the
 * title is only for screen readers and the browser tab; the intro line heads the first band.
 */
export default function PageShell({ page, children }: PageShellProps) {
  useDocumentTitle(page.title)

  return (
    <div className="mx-auto max-w-6xl px-5 pb-10">
      <h1 className="sr-only">{page.title}</h1>
      {children}
    </div>
  )
}
