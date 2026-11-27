import type { ComponentType } from 'react'
import type { Section, SectionKey } from '@/types/portfolio'
import AboutSection from './about/AboutSection'
import ContactSection from './contact/ContactSection'
import CourseworkSection from './coursework/CourseworkSection'
import EducationSection from './education/EducationSection'
import ExperienceSection from './experience/ExperienceSection'
import HackathonsSection from './hackathons/HackathonsSection'
import HeroSection from './hero/HeroSection'
import NewsSection from './news/NewsSection'
import ProjectsSection from './projects/ProjectsSection'
import RecognitionSection from './recognition/RecognitionSection'
import SkillsSection from './skills/SkillsSection'
import PlaceholderSection from './PlaceholderSection'

export interface SectionProps {
  section: Section
}

/**
 * Section key (from content/userdata.md) -> component.
 * Add a section by writing its component and registering it here.
 */
const registry: Partial<Record<SectionKey, ComponentType<SectionProps>>> = {
  hero: HeroSection,
  about: AboutSection,
  news: NewsSection,
  hackathons: HackathonsSection,
  projects: ProjectsSection,
  coursework: CourseworkSection,
  experience: ExperienceSection,
  education: EducationSection,
  skills: SkillsSection,
  recognition: RecognitionSection,
  contact: ContactSection,
}

export function getSectionComponent(key: SectionKey): ComponentType<SectionProps> {
  return registry[key] ?? PlaceholderSection
}
