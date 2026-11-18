import { getPayload } from 'payload'
import config from '@payload-config'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getAuthorName } from '@/utilities/getAuthorName'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { ReviewFactbox } from '@/components/ReviewFactbox'
import styles from '../../content-detail.module.css'

interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function ReviewDetailPage({ params }: PageProps) {
  const { slug } = await params
  const payload = await getPayload({ config })

  const review = (
    await payload.find({
      collection: 'reviews',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 1,
    })
  ).docs[0]

  if (!review) {
    return notFound()
  }

  const authorName = await getAuthorName(payload, review.author)
  const featuredImage = typeof review.featuredImage === 'object' ? review.featuredImage : null

  return (
    <article className={styles.article}>
      <header>
        <p className={styles.eyebrow}>Filmanmeldelse</p>
        <h1 className={styles.title}>{review.title}</h1>
        <div className={styles.meta}>
          {authorName && <span>Skrevet av: {authorName}</span>}
          <time dateTime={review.createdAt}>
            Publisert{' '}
            {new Intl.DateTimeFormat('nb-NO', {
              dateStyle: 'long',
              timeZone: 'Europe/Oslo',
            }).format(new Date(review.createdAt))}
          </time>
        </div>
      </header>

      {featuredImage?.url && (
        <Image
          src={featuredImage.url}
          alt={featuredImage.alt || review.title}
          width={featuredImage.width || 1600}
          height={featuredImage.height || 1000}
          sizes="(max-width: 52rem) 100vw, 52rem"
          className={styles.heroImage}
          priority
        />
      )}
      <ReviewFactbox details={review.movieDetails} />

      {review.movieUrl && (
        <p>
          <a href={review.movieUrl} target="_blank" rel="noreferrer" className={styles.backLink}>
            Se filmen <span aria-hidden="true">↗</span>
          </a>
        </p>
      )}

      {review.content ? (
        <div className={styles.richText}>
          <RichText data={review.content} />
        </div>
      ) : (
        <p className={styles.richText}>Anmeldelsen er ikke skrevet ennå.</p>
      )}
    </article>
  )
}
