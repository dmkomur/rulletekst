import Link from 'next/link'
import Image from 'next/image'
import type { Event, Home } from '@/payload-types'
import { getContentPath } from '@/utilities/contentPath'
import styles from './EventBanner.module.css'

type EventBannerData = Extract<NonNullable<Home['layout']>[number], { blockType: 'eventBanner' }>

type EventBannerProps = {
  data: EventBannerData
  event: Event
}

export function EventBanner({ data, event }: EventBannerProps) {
  const poster = typeof event.poster === 'object' ? event.poster : null

  return (
    <section className={styles.banner}>
      <div>
        <span className={styles.tag}>Neste filmkveld</span>
        <h2 className={styles.title}>{data.customTitle || event.title}</h2>
        {event.description && <p className={styles.description}>{event.description}</p>}
        <p className={styles.eventDetails}>
          {new Intl.DateTimeFormat('nb-NO', {
            dateStyle: 'long',
            timeStyle: 'short',
            timeZone: 'Europe/Oslo',
          }).format(new Date(event.eventDate))}
          <span aria-hidden="true"> · </span>
          {event.location}
        </p>
        <Link href={getContentPath('events', event.slug, event.id)} className={styles.button}>
          Les mer om filmkvelden
        </Link>
      </div>
      {poster?.url && (
        <div className={styles.imageWrapper}>
          <Image
            src={poster.url}
            alt={poster.alt || event.title}
            width={poster.width || 1200}
            height={poster.height || 800}
            sizes="(max-width: 48rem) 100vw, 40vw"
            className={styles.image}
          />
        </div>
      )}
    </section>
  )
}
