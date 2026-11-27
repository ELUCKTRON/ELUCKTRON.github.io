import portfolio from './portfolio'

export const skillGroups = portfolio.skills.filter((group) => group.kind === 'skills')
export const studyingGroups = portfolio.skills.filter((group) => group.kind === 'studying')
