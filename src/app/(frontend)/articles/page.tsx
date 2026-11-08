import { getPayload } from 'payload'
import config from '@payload-config'
import { ArticlesGrid } from '@/components/blocks/ArticlesGrid'

export const metadata = {
  title: 'Artikler — Rulletekst',
}

export default async function ArticlesPage() {
  const payload = await getPayload({ config })
  const { docs: articles } = await payload.find({
    collection: 'articles',
    sort: '-createdAt',
    depth: 1,
  })

  return <ArticlesGrid data={{ title: 'Artikler' }} articles={articles} headingLevel="h1" />
}
