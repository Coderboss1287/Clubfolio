import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../context/themeContext'
import { cn } from '../lib/cn'

export interface ThemeToggleProps {
  className?: string
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { isDark, toggleTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className={cn(
        'inline-flex h-10 w-10 min-h-[40px] min-w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[rgba(15,23,42,0.12)] bg-white text-[#0F172A] transition-colors duration-200 hover:border-[#1D4ED8]/50 hover:text-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 dark:border-white/10 dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-[#3B82F6]/60 dark:hover:text-[#3B82F6] dark:focus-visible:ring-[#3B82F6] dark:focus-visible:ring-offset-[#0B0F17]',
        className,
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
    </button>
  )
}
