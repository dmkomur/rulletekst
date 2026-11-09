import Link from 'next/link'
import type { Event } from '@/payload-types'
import { getContentPath } from '@/utilities/contentPath'
import { Pagination, type PaginationInfo } from '@/components/Pagination'
import styles from './ContentGrid.module.css'

type EventsGridProps = {
  events: Event[]
  title?: string
  pagination?: PaginationInfo
}

export function EventsGrid({ events, title = 'Kommende visninger', pagination }: EventsGridProps) {
  return (
    <section className={styles.section}>
      <h1 className={styles.heading}>{title}</h1>
      {events.length > 0 ? (
        <div className={styles.grid}>
          {events.map((event) => (
            <Link
              key={event.id}
              href={getContentPath('events', event.slug, event.id)}
              className={styles.card}
            >
              <div>
                <h2 className={styles.cardTitle}>{event.title}</h2>
                <p className={styles.cardSubtitle}>
                  {new Intl.DateTimeFormat('nb-NO', {
                    dateStyle: 'long',
                    timeStyle: 'short',
                    timeZone: 'Europe/Oslo',
                  }).format(new Date(event.eventDate))}
                </p>
                <p className={styles.cardSubtitle}>{event.location}</p>
              </div>
              <span className={styles.readMore}>
                Les mer <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <p className={styles.emptyState}>Ingen kommende visninger er publisert ennå.</p>
      )}
      {pagination && <Pagination pagination={pagination} />}
    </section>
  )
}
