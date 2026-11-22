import Link from 'next/link'
import Image from 'next/image'
import type { Review } from '@/payload-types'
import { Pagination, type PaginationInfo } from '@/components/Pagination'
import styles from './ContentGrid.module.css'

type ReviewsGridProps = {
  data: {
    title?: string
    blockType?: string
  }
  reviews: Review[]
  id?: string
  headingLevel?: 'h1' | 'h2'
  pagination?: PaginationInfo
}

export function ReviewsGrid({
  data,
  reviews,
  id,
  headingLevel = 'h2',
  pagination,
}: ReviewsGridProps) {
  const Heading = headingLevel

  const CardHeading = headingLevel === 'h1' ? 'h2' : 'h3'

  return (
    <section id={id} className={styles.section}>
      <Heading className={styles.heading}>{data.title || 'Siste anmeldelser'}</Heading>
      {reviews.length > 0 ? (
        <div className={styles.grid}>
          {reviews.map((review) => {
            const image = typeof review.featuredImage === 'object' ? review.featuredImage : null

            return (
              <Link key={review.id} href={`/reviews/${review.slug}`} className={styles.card}>
                <div>
                  {image?.url && (
                    <div className={styles.imageWrapper}>
                      <Image
                        src={image.url}
                        alt={image.alt || review.title}
                        width={image.width || 1200}
                        height={image.height || 800}
                        sizes="(max-width: 48rem) 100vw, 33vw"
                        className={styles.image}
                      />
                    </div>
                  )}
                  <CardHeading className={styles.cardTitle}>{review.title}</CardHeading>
                  {review.movieDetails?.movieTitle && (
                    <p className={styles.cardSubtitle}>Film: {review.movieDetails.movieTitle}</p>
                  )}
                </div>
                <span className={styles.readMore}>
                  Les anmeldelse <span aria-hidden="true">→</span>
                </span>
              </Link>
            )
          })}
        </div>
      ) : (
        <p className={styles.emptyState}>Ingen anmeldelser publisert ennå.</p>
      )}
      {pagination && <Pagination pagination={pagination} />}
    </section>
  )
}
