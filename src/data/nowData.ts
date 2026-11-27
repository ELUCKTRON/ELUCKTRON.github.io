import portfolio from './portfolio'

export const nowPeriods = portfolio.now
export const currentPeriod = nowPeriods.find((period) => period.status === 'current')
export const nextPeriod = nowPeriods.find((period) => period.status === 'next')
