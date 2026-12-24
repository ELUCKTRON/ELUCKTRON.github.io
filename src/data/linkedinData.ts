import linkedin from 'virtual:content/linkedin'

export const linkedInUrl = linkedin.profileUrl

/** The first group leads the skills section; the rest sit below it. */
export const [leadSkills, ...otherSkills] = linkedin.skills
