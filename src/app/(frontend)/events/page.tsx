import { getPayload } from 'payload'
import { redirect } from 'next/navigation'
import config from '@payload-config'
import { EventsGrid } from '@/components/blocks/EventsGrid'
import { CONTENT_PAGE_SIZE, parsePageNumber } from '@/utilities/pagination'

export const metadata = {
  title: 'Kommende visninger — Rulletekst',
}

type EventsPageProps = {
  searchParams: Promise<{ page?: string | string[] }>
}

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const requestedPage = parsePageNumber((await searchParams).page)
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'events',
    where: {
      eventDate: {
        greater_than: new Date().toISOString(),
      },
    },
    sort: 'eventDate',
    page: requestedPage,
    limit: CONTENT_PAGE_SIZE,
    pagination: true,
  })

  const totalPages = Math.max(result.totalPages, 1)
  if (requestedPage > totalPages) {
    redirect(totalPages === 1 ? '/events' : `/events?page=${totalPages}`)
  }

  return (
    <EventsGrid
      events={result.docs}
      pagination={{ page: requestedPage, totalPages, path: '/events' }}
    />
  )
}
