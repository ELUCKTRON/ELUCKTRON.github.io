import { Suspense } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { Outlet, ScrollRestoration, useLocation, type Location } from 'react-router'
import { forgetFailedPages } from '@/utils/lazyPage'
import ErrorFallback from './ErrorFallback'
import { useMainFocus } from './useMainFocus'

/**
 * Every address opened directly has the key "default", so those are remembered by path instead:
 * otherwise a page opened from a link would start at the scroll position of the previous one.
 */
const scrollKey = ({ key, pathname }: Location) => (key === 'default' ? pathname : key)

/** The current page. It follows the address, so the header and footer around it do not have to. */
export default function PageOutlet() {
  const { pathname } = useLocation()
  useMainFocus(pathname)

  return (
    // resetKeys: a broken page recovers when the visitor navigates away.
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      resetKeys={[pathname]}
      onReset={forgetFailedPages}
    >
      {/* Pages load on first visit; keep the space so the footer does not jump. */}
      <Suspense fallback={<div className="min-h-dvh" />}>
        {/* A new page fades in; opacity only, and it stays mounted when just the query changes. */}
        <div
          key={pathname}
          className="motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in"
        >
          <Outlet />
        </div>
        {/* In here it waits for the page's code: after a reload the page must be there to scroll. */}
        <ScrollRestoration getKey={scrollKey} />
      </Suspense>
    </ErrorBoundary>
  )
}
