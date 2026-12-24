import { getHackathon } from './hackathonsData'
import { profile } from './profileData'
import { getProject } from './projectsData'
import { awards } from './recognitionData'

/** The projects on the landing page, in the order of "- selected:" in userdata.md. */
export const selectedWork = profile.selected
  .map((slug) => getProject(slug))
  .filter((project) => project !== undefined)

/** Awards won at a hackathon, with the hackathon they belong to. */
export const wins = awards.flatMap((award) => {
  const hackathon = award.hackathon ? getHackathon(award.hackathon) : undefined
  return hackathon ? [{ award, hackathon }] : []
})
export type Win = (typeof wins)[number]

/** Awards that are not a hackathon place: scholarships and offers. */
export const honours = awards.filter((award) => !award.hackathon)
