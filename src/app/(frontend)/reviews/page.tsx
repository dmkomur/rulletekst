import { getPayload } from 'payload'
import config from '@payload-config'
import { ReviewsGrid } from '@/components/blocks/ReviewsGrid'

export const metadata = {
  title: 'Filmanmeldelser — Rulletekst',
}

export default async function ReviewsPage() {
  const payload = await getPayload({ config })
  const { docs: reviews } = await payload.find({
    collection: 'reviews',
    sort: '-createdAt',
    depth: 1,
  })

  return <ReviewsGrid data={{ title: 'Filmanmeldelser' }} reviews={reviews} headingLevel="h1" />
}
