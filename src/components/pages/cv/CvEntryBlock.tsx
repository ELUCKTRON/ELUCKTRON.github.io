import CvLink from './CvLink'
import type { CvEntry } from '@/lib/models/cvResolver'
import CvText from './CvText'

/** A job, project, degree or course: one line with title, place, tools and date, then what I did. */
export default function CvEntryBlock({ entry }: { entry: CvEntry }) {
  const { title, context, org, period, note, stack, link, bullets } = entry
  const about = org ?? context
  return (
    <div className="cv-entry">
      <div className="cv-entry-head">
        <div>
          <h5>{title}</h5>
          {about && `, ${about}`}
          {stack && <span className="cv-meta"> | {stack.join(', ')}</span>}
          {link && (
            <>
              <span className="cv-meta"> | </span>
              <CvLink href={link.href} text={link.text} />
            </>
          )}
        </div>
        {period && <p className="cv-period">{period}</p>}
      </div>
      {bullets.length <= 1 ? (
        <p>
          <CvText text={[note, ...bullets].filter(Boolean).join('. ')} />
        </p>
      ) : (
        <>
          {note && (
            <p>
              <CvText text={note} />
            </p>
          )}
          <ul className="cv-bullets">
            {bullets.map((bullet) => (
              <li key={bullet}>
                <CvText text={bullet} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
