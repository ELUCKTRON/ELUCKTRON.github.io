import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { getSectionComponent } from '@/components/sections/registry'
import { navSections, sections } from '@/data/sectionsData'
import { scrollToSection, type ScrollState } from '@/hooks/useSectionNavigation'

function sectionNumber(key: string) {
  const index = navSections.findIndex((section) => section.key === key)
  return index === -1 ? '' : String(index + 1).padStart(2, '0')
}

export default function HomePage() {
  const location = useLocation()
  const navigate = useNavigate()
  const scrollTo = (location.state as ScrollState | null)?.scrollTo

  // Arriving from a detail page with "go to section": scroll once, then clear the request.
  useEffect(() => {
    if (!scrollTo) return
    scrollToSection(scrollTo)
    navigate('.', { replace: true, state: null })
  }, [scrollTo, navigate])

  return (
    <>
      {sections.map((section) => {
        const Component = getSectionComponent(section.key)
        return <Component key={section.key} section={section} number={sectionNumber(section.key)} />
      })}
    </>
  )
}
