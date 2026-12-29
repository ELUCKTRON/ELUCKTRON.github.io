import { NavLink } from 'react-router'
import { profile } from '@/data/profileData'

/**
 * My name, linking home, lettered in metal: gold on the landing page, silver on every other one
 * (`brand` in theme.css reads the link's aria-current). A reflection crosses it now and then.
 */
export default function BrandLink() {
  return (
    <NavLink
      to="/"
      end
      className="brand justify-self-start rounded-full px-3 py-1.5 font-heading text-base font-semibold tracking-tight @min-[62rem]/bar:whitespace-nowrap focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none sm:text-lg"
    >
      <span className="brand-name">
        {profile.name}
        {/* The reflection: a window sliding over a bright copy of the name (theme.css). */}
        <span aria-hidden="true" data-text={profile.name} className="brand-glint" />
      </span>
    </NavLink>
  )
}
