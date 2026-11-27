import type { ComponentType } from 'react'
import type { Section, SectionKey } from '@/types/portfolio'
import HeroSection from './hero/HeroSection'
import PlaceholderSection from './PlaceholderSection'

export interface SectionProps {
  section: Section
  number: string
}

/**
 * Section key (from content/userdata.md) -> component.
 * Add a section by writing its component and registering it here.
 */
const registry: Partial<Record<SectionKey, ComponentType<SectionProps>>> = {
  hero: HeroSection,
}

export function getSectionComponent(key: SectionKey): ComponentType<SectionProps> {
  return registry[key] ?? PlaceholderSection
}
