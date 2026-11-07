'use client'

import { useEffect, useState } from 'react'
import styles from './ThemeToggle.module.css'

export function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  useEffect(() => {
    const syncTheme = () => {
      setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
    }

    syncTheme()
    window.addEventListener('themechange', syncTheme)

    return () => window.removeEventListener('themechange', syncTheme)
  }, [])

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
    document.documentElement.dataset.theme = newTheme
    window.dispatchEvent(new Event('themechange'))

    try {
      localStorage.setItem('theme', newTheme)
    } catch (error) {
      console.error('Could not save the theme preference.', error)
    }
  }

  return (
    <button
      type="button"
      className={styles.themeToggleBtn}
      onClick={toggleTheme}
      role="switch"
      aria-checked={theme === 'dark'}
      aria-label="Bytt tema"
      title={`Bytt til ${theme === 'light' ? 'mørkt' : 'lyst'} tema`}
    >
      <span className={styles.themeToggleThumb} />
    </button>
  )
}
