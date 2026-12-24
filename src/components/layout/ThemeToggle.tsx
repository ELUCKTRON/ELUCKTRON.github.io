import { Moon, Sun } from 'lucide-react'
import { useThemeMode } from '@/providers/themeContext'
import './theme-toggle.css'

/** Sun or moon in the header. It lights up and pops; the look lives in theme-toggle.css. */
export default function ThemeToggle() {
  const { mode, toggle } = useThemeMode()
  const next = mode === 'dark' ? 'light' : 'dark'
  const Icon = mode === 'dark' ? Sun : Moon

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={`Switch to ${next} theme`}
    >
      <Icon key={mode} className="size-4.5" aria-hidden />
    </button>
  )
}
