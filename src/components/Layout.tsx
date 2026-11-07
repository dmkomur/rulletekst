import type { ReactNode } from 'react'
import { Header } from './Header'
import styles from './Layout.module.css'

type LayoutProps = {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className={styles.layoutWrapper}>
      <Header />
      <main id="main-content" className={styles.mainContent}>
        {children}
      </main>
    </div>
  )
}
