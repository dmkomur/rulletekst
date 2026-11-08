import Link from 'next/link'
import type { Event } from '@/payload-types'
import { getContentPath } from '@/utilities/contentPath'
import styles from './ContentGrid.module.css'

type EventsGridProps = {
  events: Event[]
  title?: string
}

export function EventsGrid({ events, title = 'Kommende visninger' }: EventsGridProps) {
  return (
    <section className={styles.section}>
      <h1 className={styles.heading}>{title}</h1>
      {events.length > 0 ? (
        <div className={styles.grid}>
          {events.map((event) => (
            <article key={event.id} className={styles.card}>
              <div>
                <h2 className={styles.cardTitle}>
                  <Link href={getContentPath('events', event.slug, event.id)}>{event.title}</Link>
                </h2>
                <p className={styles.cardSubtitle}>
                  {new Intl.DateTimeFormat('nb-NO', {
                    dateStyle: 'long',
                    timeStyle: 'short',
                    timeZone: 'Europe/Oslo',
                  }).format(new Date(event.eventDate))}
                </p>
                <p className={styles.cardSubtitle}>{event.location}</p>
              </div>
              <Link
                href={getContentPath('events', event.slug, event.id)}
                className={styles.readMore}
              >
                Les mer <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <p className={styles.emptyState}>Ingen kommende visninger er publisert ennå.</p>
      )}
    </section>
  )
}
