import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import { EventRegistration } from '@/components/EventRegistration'
import { isEventUpcoming } from '@/utilities/isEventUpcoming'
import styles from '../../content-detail.module.css'
import eventStyles from './page.module.css'

type EventPageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: EventPageProps) {
  const { slug } = await params
  const payload = await getPayload({ config })
  const event = /^[a-f\d]{24}$/i.test(slug)
    ? await payload.findByID({ collection: 'events', id: slug, overrideAccess: true })
    : (
        await payload.find({
          collection: 'events',
          where: { slug: { equals: slug } },
          limit: 1,
        })
      ).docs[0]

  return {
    title: event ? `${event.title} — Rulletekst` : 'Filmvisning — Rulletekst',
  }
}

export default async function EventDetailPage({ params }: EventPageProps) {
  const { slug } = await params
  const payload = await getPayload({ config })
  const event = /^[a-f\d]{24}$/i.test(slug)
    ? await payload.findByID({ collection: 'events', id: slug, overrideAccess: true, depth: 1 })
    : (
        await payload.find({
          collection: 'events',
          where: { slug: { equals: slug } },
          limit: 1,
          depth: 1,
        })
      ).docs[0]

  if (!event) notFound()

  const poster = typeof event.poster === 'object' ? event.poster : null

  return (
    <article className={styles.article}>
      <header className={eventStyles.eventHeader}>
        <p className={styles.eyebrow}>Filmvisning</p>
        <div className={eventStyles.titleRow}>
          <h1 className={styles.title}>{event.title}</h1>
          <EventRegistration
            eventId={event.id}
            eventTitle={event.title}
            isUpcoming={isEventUpcoming(event.eventDate)}
            ageLimit={event.ageLimit}
          />
        </div>
        <div className={styles.eventFacts}>
          <time dateTime={event.eventDate}>
            {new Intl.DateTimeFormat('nb-NO', {
              dateStyle: 'full',
              timeStyle: 'short',
              timeZone: 'Europe/Oslo',
            }).format(new Date(event.eventDate))}
          </time>
          <span>{event.location}</span>
          <span>
            Aldersgrense:{' '}
            {event.ageLimit === 'A' || !event.ageLimit ? 'Alle aldre' : `${event.ageLimit} år`}
          </span>
        </div>
      </header>

      {poster?.url && (
        <Image
          src={poster.url}
          alt={poster.alt || event.title}
          width={poster.width || 1600}
          height={poster.height || 1000}
          sizes="(max-width: 52rem) 100vw, 52rem"
          className={styles.heroImage}
          priority
        />
      )}

      {event.description && <p className={styles.richText}>{event.description}</p>}
    </article>
  )
}
