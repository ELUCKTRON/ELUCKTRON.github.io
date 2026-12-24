import type { Hackathon } from '@/types/portfolio'
import portfolio from './portfolio'

export const hackathons = [...portfolio.hackathons].sort((a, b) => a.rank - b.rank)

export function getHackathon(slug: string) {
  return hackathons.find((hackathon) => hackathon.slug === slug)
}

/** The hackathon pages before and after this one, best result first. */
export function hackathonNeighbours(slug: string): { previous?: Hackathon; next?: Hackathon } {
  const at = hackathons.findIndex((hackathon) => hackathon.slug === slug)
  return at < 0 ? {} : { previous: hackathons[at - 1], next: hackathons[at + 1] }
}
