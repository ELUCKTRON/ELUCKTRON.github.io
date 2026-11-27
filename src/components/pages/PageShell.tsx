import type { ReactNode } from 'react'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import type { Page } from '@/types/portfolio'

interface PageShellProps {
  page: Page
  children: ReactNode
}

/**
 * Common frame of a page. The menu already shows which page is open, so the title is only
 * for screen readers and the browser tab; the optional intro line sits centred on top.
 */
export default function PageShell({ page, children }: PageShellProps) {
  useDocumentTitle(page.title)

  return (
    <div className="mx-auto max-w-6xl px-5 pt-12 pb-24 sm:pt-16">
      <h1 className="sr-only">{page.title}</h1>
      {page.intro && (
        <p className="mx-auto w-fit max-w-2xl glass rounded-2xl px-6 py-4 text-center text-lg text-pretty text-muted-foreground">
          {page.intro}
        </p>
      )}
      <div className={page.intro ? 'mt-10' : undefined}>{children}</div>
    </div>
  )
}
