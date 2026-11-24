'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ThemeToggle } from './ThemeToggle'
import styles from './Header.module.css'

const NAV_ITEMS = [
  { label: 'Hjem', href: '/' },
  { label: 'Anmeldelser', href: '/reviews' },
  { label: 'Artikler', href: '/articles' },
  { label: 'Visninger', href: '/events' },
  { label: 'Om oss', href: '/about' },
]

function LogoMark() {
  return (
    <>
      Ru
      <span className={styles.logoAccent}>l</span>
      <span className={styles.logoSecondary}>l</span>
      etekst
    </>
  )
}

export function Header() {
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 48rem)')
    const closeOnDesktop = () => {
      if (desktopQuery.matches) {
        setIsMenuOpen(false)
      }
    }

    desktopQuery.addEventListener('change', closeOnDesktop)
    return () => desktopQuery.removeEventListener('change', closeOnDesktop)
  }, [])

  useEffect(() => {
    if (!isMenuOpen) {
      return
    }

    const previousOverflow = document.body.style.overflow
    const menuButton = menuButtonRef.current
    document.body.style.overflow = 'hidden'
    const focusFrame = window.requestAnimationFrame(() => closeButtonRef.current?.focus())

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
        return
      }

      if (event.key === 'Tab') {
        const focusableElements = drawerRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])',
        )
        const firstElement = focusableElements?.[0]
        const lastElement = focusableElements?.[focusableElements.length - 1]

        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault()
          lastElement?.focus()
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault()
          firstElement?.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      window.cancelAnimationFrame(focusFrame)
      menuButton?.focus()
    }
  }, [isMenuOpen])

  const closeMenu = () => setIsMenuOpen(false)

  return (
    <header className={styles.siteHeader}>
      <div className={styles.headerGrid}>
        <Link href="/" className={styles.logo}>
          <LogoMark />
        </Link>

        <nav className={styles.desktopNav} aria-label="Hovednavigasjon">
          {NAV_ITEMS.map((item) => {
            const isCurrent = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${isCurrent ? styles.navLinkActive : ''}`}
                aria-current={isCurrent ? 'page' : undefined}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className={styles.headerControls}>
          <div className={styles.desktopThemeToggle}>
            <ThemeToggle />
          </div>
          <button
            ref={menuButtonRef}
            type="button"
            className={styles.menuButton}
            aria-label={isMenuOpen ? 'Lukk meny' : 'Åpne meny'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <span
              className={`${styles.menuIcon} ${isMenuOpen ? styles.menuIconOpen : ''}`}
              aria-hidden="true"
            >
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>

      <button
        type="button"
        tabIndex={-1}
        aria-label="Lukk meny"
        aria-hidden="true"
        className={`${styles.drawerOverlay} ${isMenuOpen ? styles.drawerOverlayVisible : ''}`}
        onClick={closeMenu}
      />

      <aside
        ref={drawerRef}
        id="mobile-menu"
        className={`${styles.mobileDrawer} ${isMenuOpen ? styles.mobileDrawerOpen : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobilnavigasjon"
        aria-hidden={!isMenuOpen}
        inert={!isMenuOpen}
      >
        <div className={styles.drawerHeader}>
          <span className={styles.logo}>
            <LogoMark />
          </span>
          <button
            ref={closeButtonRef}
            type="button"
            className={styles.closeLabel}
            aria-label="Lukk meny"
            onClick={closeMenu}
          >
            <span className={styles.closeIcon} aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>

        <nav className={styles.mobileNav} aria-label="Mobilnavigasjon">
          {NAV_ITEMS.map((item) => {
            const isCurrent = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.mobileNavLink} ${isCurrent ? styles.mobileNavLinkActive : ''}`}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={closeMenu}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>
        <div className={styles.mobileThemeToggle}>
          <span>Tema</span>
          <ThemeToggle />
        </div>
      </aside>
    </header>
  )
}
