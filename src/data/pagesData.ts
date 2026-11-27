import type { PageKey } from '@/types/portfolio'
import portfolio from './portfolio'

export const pages = portfolio.pages
export const navPages = pages.filter((page) => page.nav)

/** URL path of a page: "home" is "/", the rest are "/<key>". */
export function pathOf(key: PageKey) {
  return key === 'home' ? '/' : `/${key}`
}
