import Footer from './Footer'
import Header from './Header'
import PageOutlet from './PageOutlet'

/** The frame of every page. It has no state: only PageOutlet and the menu follow the address. */
export default function Layout() {
  return (
    <div className="isolate flex min-h-dvh flex-col">
      <div aria-hidden="true" className="ambient" />
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 overflow-x-clip outline-none">
        <PageOutlet />
      </main>
      <Footer />
    </div>
  )
}
