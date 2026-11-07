import styles from './page.module.css'

export default function HomePage() {
  return (
    <div className={styles.homePage}>
      <section id="home" className={styles.intro}>
        <p className={styles.eyebrow}>Studentfilmklubben</p>
        <h1>Velkommen til Rulletekst</h1>
        <p className={styles.description}>
          Studentfilmklubben for deg som elsker film. Her deler vi anmeldelser, arrangerer visninger
          og dykker ned i filmhistorien.
        </p>
      </section>

      <section id="reviews" className={styles.contentSection}>
        <h2>Siste anmeldelser</h2>
        <p className={styles.placeholder}>
          Her kommer snart liste over filmanmeldelser fra Payload CMS...
        </p>
      </section>

      <section id="events" className={styles.contentSection}>
        <h2>Visninger</h2>
        <p className={styles.placeholder}>Informasjon om kommende visninger kommer her.</p>
      </section>

      <section id="about" className={styles.contentSection}>
        <h2>Om oss</h2>
        <p className={styles.placeholder}>Mer om studentfilmklubben Rulletekst kommer snart.</p>
      </section>
    </div>
  )
}
