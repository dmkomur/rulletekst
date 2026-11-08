import styles from '../content-detail.module.css'

export const metadata = {
  title: 'Om oss — Rulletekst',
  description: 'Bli kjent med studentfilmklubben Rulletekst.',
}

export default function AboutPage() {
  return (
    <article className={styles.article}>
      <p className={styles.eyebrow}>Studentfilmklubben</p>
      <h1 className={styles.title}>Om Rulletekst</h1>
      <div className={styles.richText}>
        <p>
          Rulletekst er en studentfilmklubb for alle som er glad i film. Vi samles for å se gode
          filmer, dele anmeldelser og fortsette samtalen etter at rulleteksten er ferdig.
        </p>
      </div>
    </article>
  )
}
