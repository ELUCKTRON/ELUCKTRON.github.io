import { siteUrl } from '@/data/cvData'
import { profile } from '@/data/profileData'
import CvLink from './CvLink'

const contacts = [
  `mailto:${profile.email}`,
  siteUrl,
  ...profile.links.filter((link) => link.kind === 'external').map((link) => link.href),
]

/** Who, what and looking for what first, then one line on how to reach me. */
export default function CvSheetHeader({
  headline,
  seeking,
}: {
  headline: string
  seeking: string
}) {
  return (
    <header className="cv-header">
      <div>
        <h3 className="cv-name">{profile.name}</h3>
        <p className="cv-headline">{headline}</p>
        <p className="cv-seeking">{seeking}</p>
      </div>
      <ul className="cv-contacts">
        <li>{profile.location}</li>
        {contacts.map((href) => (
          <li key={href}>
            <CvLink href={href} />
          </li>
        ))}
      </ul>
    </header>
  )
}
