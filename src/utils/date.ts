const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "2026-11" -> "Nov 2026", "2026-11-24" -> "24 Nov 2026", "2017" -> "2017". */
export function formatDate(date: string) {
  const [year, month, day] = date.split('-')
  if (!month) return year
  const label = `${MONTHS[Number(month) - 1]} ${year}`
  return day ? `${Number(day)} ${label}` : label
}

/** Year of a YYYY[-MM[-DD]] date. */
export function yearOf(date: string) {
  return date.slice(0, 4)
}
