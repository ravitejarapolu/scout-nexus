"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Avoid hydration mismatch by only rendering after mount
  useEffect(() => {
    setMounted(true)
  }, [])

  const handleThemeToggle = () => {
    // Add view transition if supported
    if (typeof document !== 'undefined' && 'startViewTransition' in document) {
      // @ts-ignore - TypeScript doesn't have types for this yet
      document.startViewTransition(() => {
        setTheme(theme === "dark" ? "light" : "dark")
      })
    } else {
      setTheme(theme === "dark" ? "light" : "dark")
    }
  }

  if (!mounted) {
    return (
      <button className="p-2 rounded-md bg-slate-200 dark:bg-slate-800 transition-all duration-300 ease-in-out hover:scale-105 hover:bg-slate-300 dark:hover:bg-slate-700">
        <div className="h-5 w-5" />
      </button>
    )
  }

  return (
    <button
      onClick={handleThemeToggle}
      className="p-2 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-white transition-all duration-300 ease-in-out hover:scale-105 hover:bg-slate-300 dark:hover:bg-slate-700 hover:shadow-md active:scale-95"
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
    >
      <div className="relative h-5 w-5">
        <Sun 
          className={`h-5 w-5 absolute transition-all duration-300 ease-in-out ${
            theme === "dark" 
              ? "rotate-90 scale-0 opacity-0" 
              : "rotate-0 scale-100 opacity-100"
          }`} 
        />
        <Moon 
          className={`h-5 w-5 absolute transition-all duration-300 ease-in-out ${
            theme === "dark" 
              ? "rotate-0 scale-100 opacity-100" 
              : "-rotate-90 scale-0 opacity-0"
          }`} 
        />
      </div>
    </button>
  )
}
