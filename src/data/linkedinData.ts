import linkedin from 'virtual:content/linkedin'

export type { LinkedInPost } from '@/lib/content/sources/linkedin'

/** The three newest public LinkedIn posts. */
export const latestPosts = linkedin.posts.slice(0, 3)
export const linkedInUrl = linkedin.profileUrl

/** The first group leads the skills section; the rest sit below it. */
export const [leadSkills, ...otherSkills] = linkedin.skills
