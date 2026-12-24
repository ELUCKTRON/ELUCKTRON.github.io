import BrandLink from './BrandLink'
import MainNav from './MainNav'
import MobileMenu from './MobileMenu'
import SkipLink from './SkipLink'
import ThemeToggle from './ThemeToggle'

/**
 * A floating glass bar. Sticky and CSS only, so scrolling renders nothing; each part
 * subscribes to what it shows. The gaps around the bar let clicks through to the page.
 * It measures itself in letters (rem of a container query), so large text gets the menu button;
 * at 200% on a phone the buttons stop growing and the name takes two lines.
 */
export default function Header() {
  return (
    <header className="pointer-events-none @container/bar sticky top-0 z-40 px-[min(0.75rem,3vw)] pt-[min(0.75rem,3vw)]">
      <SkipLink />
      <div className="glass glass-bar pointer-events-auto relative mx-auto grid max-w-5xl grid-cols-[1fr_auto] items-center gap-2 rounded-full p-1.5 @min-[62rem]/bar:grid-cols-[1fr_auto_1fr]">
        <BrandLink />
        <MainNav />
        <div className="flex items-center gap-1 justify-self-end">
          <ThemeToggle />
          <MobileMenu />
        </div>
      </div>
    </header>
  )
}
