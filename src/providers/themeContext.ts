import { createContext, useContext } from 'react'
import type { ThemeMode } from '@/types/theme'

/** Same key as the inline script in index.html, which applies the theme before React loads. */
export const THEME_STORAGE_KEY = 'elucktron-theme'

export interface ThemeModeContextValue {
  mode: ThemeMode
  toggle: () => void
}

export const ThemeModeContext = createContext<ThemeModeContextValue | null>(null)

export function useThemeMode() {
  const context = useContext(ThemeModeContext)
  if (!context) throw new Error('useThemeMode must be used within ThemeProvider')
  return context
}
