import { getPayload } from 'payload'
import { redirect } from 'next/navigation'
import config from '@payload-config'
import { ReviewsGrid } from '@/components/blocks/ReviewsGrid'
import { CONTENT_PAGE_SIZE, parsePageNumber } from '@/utilities/pagination'

export const metadata = {
  title: 'Filmanmeldelser — Rulletekst',
}

type ReviewsPageProps = {
  searchParams: Promise<{ page?: string | string[] }>
}

export default async function ReviewsPage({ searchParams }: ReviewsPageProps) {
  const requestedPage = parsePageNumber((await searchParams).page)
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'reviews',
    sort: '-createdAt',
    depth: 1,
    page: requestedPage,
    limit: CONTENT_PAGE_SIZE,
    pagination: true,
  })

  const totalPages = Math.max(result.totalPages, 1)
  if (requestedPage > totalPages) {
    redirect(totalPages === 1 ? '/reviews' : `/reviews?page=${totalPages}`)
  }

  return (
    <ReviewsGrid
      data={{ title: 'Filmanmeldelser' }}
      reviews={result.docs}
      headingLevel="h1"
      pagination={{ page: requestedPage, totalPages, path: '/reviews' }}
    />
  )
}
