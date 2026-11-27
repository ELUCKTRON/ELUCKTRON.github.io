import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useThemeMode } from '@/providers/themeContext'

export default function ThemeToggle() {
  const { mode, toggle } = useThemeMode()
  const next = mode === 'dark' ? 'light' : 'dark'

  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label={`Switch to ${next} theme`}>
      {mode === 'dark' ? <Sun /> : <Moon />}
    </Button>
  )
}
