import Link from 'next/link'
import Image from 'next/image'
import type { Article } from '@/payload-types'
import { getContentPath } from '@/utilities/contentPath'
import { Pagination, type PaginationInfo } from '@/components/Pagination'
import styles from './ContentGrid.module.css'

type ArticlesGridProps = {
  data: {
    title?: string
    blockType?: string
  }
  articles: Article[]
  id?: string
  headingLevel?: 'h1' | 'h2'
  pagination?: PaginationInfo
}

export function ArticlesGrid({
  data,
  articles,
  id,
  headingLevel = 'h2',
  pagination,
}: ArticlesGridProps) {
  const Heading = headingLevel

  const CardHeading = headingLevel === 'h1' ? 'h2' : 'h3'

  return (
    <section id={id} className={styles.section}>
      <Heading className={styles.heading}>{data.title || 'Aktuelle artikler'}</Heading>
      {articles.length > 0 ? (
        <div className={styles.grid}>
          {articles.map((article) => {
            const image = typeof article.featuredImage === 'object' ? article.featuredImage : null

            return (
              <Link
                key={article.id}
                href={getContentPath('articles', article.slug, article.id)}
                className={styles.card}
              >
                <div>
                  {image?.url && (
                    <div className={styles.imageWrapper}>
                      <Image
                        src={image.url}
                        alt={image.alt || article.title}
                        width={image.width || 1200}
                        height={image.height || 800}
                        sizes="(max-width: 48rem) 100vw, 33vw"
                        className={styles.image}
                      />
                    </div>
                  )}
                  <CardHeading className={styles.cardTitle}>{article.title}</CardHeading>
                  {article.subtitle && <p className={styles.cardSubtitle}>{article.subtitle}</p>}
                </div>
                <span className={styles.readMore}>
                  Les artikkel <span aria-hidden="true">→</span>
                </span>
              </Link>
            )
          })}
        </div>
      ) : (
        <p className={styles.emptyState}>Ingen artikler publisert ennå.</p>
      )}
      {pagination && <Pagination pagination={pagination} />}
    </section>
  )
}
