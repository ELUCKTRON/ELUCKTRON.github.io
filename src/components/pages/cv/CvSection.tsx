import type { ReactNode } from 'react'
import type { CvSectionKey } from '@/lib/content/sources/cv'
import CvAwards from './CvAwards'
import CvCourses from './CvCourses'
import CvEntryBlock from './CvEntryBlock'
import CvFacts from './CvFacts'
import CvSkills from './CvSkills'
import type { CvEntry, Cv } from '@/lib/models/cvResolver'

const entries = (items: CvEntry[]) =>
  items.length > 0 && items.map((entry) => <CvEntryBlock key={entry.title} entry={entry} />)

/** Section key (from content/cvs.json) -> heading and content. */
const SECTIONS: Record<CvSectionKey, { title: string; render: (cv: Cv) => ReactNode }> = {
  profile: { title: 'Summary', render: (cv) => <p>{cv.profile}</p> },
  coursework: {
    title: 'Relevant coursework',
    render: (cv) => cv.coursework.length > 0 && <CvCourses courses={cv.coursework} />,
  },
  projects: { title: 'Projects', render: (cv) => entries(cv.projects) },
  experience: { title: 'Work experience', render: (cv) => entries(cv.experience) },
  education: { title: 'Education', render: (cv) => entries(cv.education) },
  recognition: {
    title: 'Awards',
    render: (cv) => cv.recognition.length > 0 && <CvAwards titles={cv.recognition} />,
  },
  skills: {
    title: 'Skills',
    render: (cv) => cv.skills.length > 0 && <CvSkills groups={cv.skills} />,
  },
  languages: {
    title: 'Languages and certifications',
    render: ({ languages, certificates }) => (
      <CvFacts
        facts={[
          ...languages.map(({ name, level }) => ({ label: name, value: level })),
          ...certificates.map(({ title, date }) => ({ label: title, value: date.slice(0, 4) })),
        ]}
      />
    ),
  },
}

/** One headed section of the sheet. A section without content is left out. */
export default function CvSection({ section, cv }: { section: CvSectionKey; cv: Cv }) {
  const { title, render } = SECTIONS[section]
  const content = render(cv)
  if (!content) return null
  return (
    <section className="cv-section" aria-label={title}>
      <h4>{title}</h4>
      {content}
    </section>
  )
}
