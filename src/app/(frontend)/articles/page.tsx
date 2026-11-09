import { getPayload } from 'payload'
import { redirect } from 'next/navigation'
import config from '@payload-config'
import { ArticlesGrid } from '@/components/blocks/ArticlesGrid'
import { CONTENT_PAGE_SIZE, parsePageNumber } from '@/utilities/pagination'

export const metadata = {
  title: 'Artikler — Rulletekst',
}

type ArticlesPageProps = {
  searchParams: Promise<{ page?: string | string[] }>
}

export default async function ArticlesPage({ searchParams }: ArticlesPageProps) {
  const requestedPage = parsePageNumber((await searchParams).page)
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'articles',
    sort: '-createdAt',
    depth: 1,
    page: requestedPage,
    limit: CONTENT_PAGE_SIZE,
    pagination: true,
  })

  const totalPages = Math.max(result.totalPages, 1)
  if (requestedPage > totalPages) {
    redirect(totalPages === 1 ? '/articles' : `/articles?page=${totalPages}`)
  }

  return (
    <ArticlesGrid
      data={{ title: 'Artikler' }}
      articles={result.docs}
      headingLevel="h1"
      pagination={{ page: requestedPage, totalPages, path: '/articles' }}
    />
  )
}
