import portfolio from './portfolio'

export const hackathons = [...portfolio.hackathons].sort((a, b) => a.rank - b.rank)

export function getHackathon(slug: string) {
  return hackathons.find((hackathon) => hackathon.slug === slug)
}
