import portfolio from './portfolio'

export const education = portfolio.education
export const mainEducation = education.filter((entry) => !entry.compact)
export const compactEducation = education.filter((entry) => entry.compact)
