import { getPayload } from 'payload'
import config from '@payload-config'
import { EventBanner } from '@/components/blocks/EventBanner'
import { ReviewsGrid } from '@/components/blocks/ReviewsGrid'
import { ArticlesGrid } from '@/components/blocks/ArticlesGrid'
import { defaultHomeBlocks } from '@/blocks/homeBlocks'
import styles from './page.module.css'

export default async function HomePage() {
  const payload = await getPayload({ config })
  const homeData = await payload.findGlobal({ slug: 'home', depth: 2 })
  const blocks = homeData.layout && homeData.layout.length > 0 ? homeData.layout : defaultHomeBlocks

  const blockContent = await Promise.all(
    blocks.map(async (block, index) => {
      const key = ('id' in block ? block.id : undefined) ?? `${block.blockType}-${index}`

      switch (block.blockType) {
        case 'eventBanner': {
          const event =
            typeof block.event === 'string'
              ? await payload.findByID({
                  collection: 'events',
                  id: block.event,
                  depth: 1,
                })
              : block.event

          return <EventBanner key={key} data={block} event={event} />
        }
        case 'reviewsGrid': {
          const { docs: reviews } = await payload.find({
            collection: 'reviews',
            limit: Math.min(Math.max(block.limit ?? 3, 1), 12),
            sort: '-createdAt',
            depth: 1,
          })

          return <ReviewsGrid key={key} data={block} reviews={reviews} />
        }
        case 'articlesGrid': {
          const { docs: articles } = await payload.find({
            collection: 'articles',
            limit: Math.min(Math.max(block.limit ?? 2, 1), 12),
            sort: '-createdAt',
            depth: 1,
          })

          return <ArticlesGrid key={key} data={block} articles={articles} />
        }
      }
    }),
  )

  return (
    <div className={styles.homePage}>
      <section className={styles.hero}>
        {homeData.hero?.eyebrow && <p className={styles.eyebrow}>{homeData.hero.eyebrow}</p>}
        <h1 className={styles.heroTitle}>
          {homeData.hero?.title || 'Filmen er slutt. Samtalen begynner.'}
        </h1>
        {homeData.hero?.description && (
          <p className={styles.heroDescription}>{homeData.hero.description}</p>
        )}
      </section>

      {blockContent}
    </div>
  )
}
