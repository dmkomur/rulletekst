import { getPayload } from 'payload'
import config from '@payload-config'
import { EventsGrid } from '@/components/blocks/EventsGrid'

export const metadata = {
  title: 'Kommende visninger — Rulletekst',
}

export default async function EventsPage() {
  const payload = await getPayload({ config })
  const { docs: events } = await payload.find({
    collection: 'events',
    where: {
      eventDate: {
        greater_than: new Date().toISOString(),
      },
    },
    sort: 'eventDate',
  })

  return <EventsGrid events={events} />
}
