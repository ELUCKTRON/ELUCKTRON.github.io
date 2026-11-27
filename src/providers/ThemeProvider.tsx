import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { THEME_STORAGE_KEY, ThemeModeContext, type ThemeMode } from './themeContext'

function getInitialMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Storage blocked (private mode): fall back to the system setting.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(getInitialMode)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', mode === 'dark')
  }, [mode])

  const toggle = useCallback(() => {
    setMode((previous) => {
      const next = previous === 'light' ? 'dark' : 'light'
      // Saved only on an explicit choice, so visitors who never toggle keep following the system.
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
