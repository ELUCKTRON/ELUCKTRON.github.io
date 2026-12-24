import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { ThemeMode } from '@/types/theme'
import { THEME_STORAGE_KEY, ThemeModeContext } from './themeContext'

function getInitialMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Storage blocked (private mode): use the default.
  }
  // Dark is the site default; light is available through the toggle.
  return 'dark'
}

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(getInitialMode)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', mode === 'dark')
  }, [mode])

  const toggle = useCallback(() => {
    setMode((previous) => {
      const next = previous === 'light' ? 'dark' : 'light'
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next)
      } catch {
        // Storage blocked: the choice lasts for this visit only.
      }
      return next
    })
  }, [])

  const value = useMemo(() => ({ mode, toggle }), [mode, toggle])

  return <ThemeModeContext.Provider value={value}>{children}</ThemeModeContext.Provider>
}
