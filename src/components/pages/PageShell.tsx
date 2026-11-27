import type { ReactNode } from 'react'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import type { Page } from '@/types/portfolio'

interface PageShellProps {
  page: Page
  children: ReactNode
}

/** Common frame of a page: title, optional intro line, content. */
export default function PageShell({ page, children }: PageShellProps) {
  useDocumentTitle(page.title)

  return (
    <div className="mx-auto max-w-6xl px-5 pt-14 pb-24 sm:pt-20">
      <h1 className="text-4xl sm:text-5xl">{page.title}</h1>
      {page.intro && (
        <p className="mt-4 max-w-2xl text-lg text-pretty text-muted-foreground">{page.intro}</p>
      )}
      <div className="mt-12">{children}</div>
    </div>
  )
}
