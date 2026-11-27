import portfolio from './portfolio'

export const awards = portfolio.recognition.filter((entry) => entry.kind === 'award')
export const notes = portfolio.recognition.filter((entry) => entry.kind === 'note')
export const footnotes = portfolio.recognition.filter((entry) => entry.kind === 'footnote')
