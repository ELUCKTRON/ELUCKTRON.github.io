import { Suspense } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import ErrorFallback from './ErrorFallback'
import Footer from './Footer'
import Header from './Header'

export default function Layout() {
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {/* resetKeys: a broken page recovers when the visitor navigates away. */}
        <ErrorBoundary FallbackComponent={ErrorFallback} resetKeys={[pathname]}>
          {/* Pages load on first visit; keep the space so the footer does not jump. */}
          <Suspense fallback={<div className="min-h-dvh" />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  )
}
