import { getPayload } from 'payload'
import Link from 'next/link'
import config from '@payload-config'
import { EventBanner } from '@/components/blocks/EventBanner'
import { ReviewsGrid } from '@/components/blocks/ReviewsGrid'
import { ArticlesGrid } from '@/components/blocks/ArticlesGrid'
import { defaultHomeBlocks } from '@/blocks/homeBlocks'
import styles from './page.module.css'

export const dynamic = 'force-dynamic'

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
    <div className={styles.homePage} data-full-bleed-page>
      <section className={styles.hero}>
        <span className={styles.dust} aria-hidden="true" />
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>{homeData.hero?.eyebrow || 'Studentdrevet filmkritikk'}</p>
          <h1 className={styles.heroTitle}>
            {homeData.hero?.title || 'Blikk for film. Rom for samtale.'}
          </h1>
          <p className={styles.heroDescription}>
            {homeData.hero?.description ||
              'Vi utforsker filmene lag for lag — fra sterke fortellinger og dristige valg til detaljene som blir med oss ut av salen.'}
          </p>
          <Link className={styles.heroLink} href="/reviews">
            Utforsk anmeldelser <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <div className={styles.contentSections}>{blockContent}</div>
    </div>
  )
}
