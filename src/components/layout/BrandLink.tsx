import { NavLink } from 'react-router'
import { cn } from '@/lib/utils'
import { profile } from '@/data/profileData'

/** My name, linking home. It turns gold on the home page. */
export default function BrandLink() {
  return (
    <NavLink
      to="/"
      end
      className={({ isActive }) =>
        cn(
          'justify-self-start rounded-full px-3 py-1.5 font-heading text-base font-semibold tracking-tight transition-colors @min-[62rem]/bar:whitespace-nowrap hover:text-highlight focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none sm:text-lg',
          isActive && 'text-highlight',
        )
      }
    >
      {profile.name}
    </NavLink>
  )
}
