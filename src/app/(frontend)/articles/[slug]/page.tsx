import Image from 'next/image'
import { notFound } from 'next/navigation'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { getAuthorName } from '@/utilities/getAuthorName'
import styles from '../../content-detail.module.css'

type ArticlePageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ArticlePageProps) {
  const { slug } = await params
  const payload = await getPayload({ config })
  const article = /^[a-f\d]{24}$/i.test(slug)
    ? await payload.findByID({ collection: 'articles', id: slug, overrideAccess: true })
    : (
        await payload.find({
          collection: 'articles',
          where: { slug: { equals: slug } },
          limit: 1,
        })
      ).docs[0]

  return {
    title: article ? `${article.title} — Rulletekst` : 'Artikkel — Rulletekst',
  }
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params
  const payload = await getPayload({ config })
  const article = /^[a-f\d]{24}$/i.test(slug)
    ? await payload.findByID({ collection: 'articles', id: slug, overrideAccess: true, depth: 1 })
    : (
        await payload.find({
          collection: 'articles',
          where: { slug: { equals: slug } },
          limit: 1,
          depth: 1,
        })
      ).docs[0]

  if (!article) notFound()

  const authorName = await getAuthorName(payload, article.author)
  const featuredImage = typeof article.featuredImage === 'object' ? article.featuredImage : null

  return (
    <article className={styles.article}>
      <header>
        <p className={styles.eyebrow}>Artikkel</p>
        <h1 className={styles.title}>{article.title}</h1>
        {article.subtitle && <p className={styles.subtitle}>{article.subtitle}</p>}
        <div className={styles.meta}>
          {authorName && <span>Skrevet av: {authorName}</span>}
          <time dateTime={article.createdAt}>
            Publisert{' '}
            {new Intl.DateTimeFormat('nb-NO', {
              dateStyle: 'long',
              timeZone: 'Europe/Oslo',
            }).format(new Date(article.createdAt))}
          </time>
        </div>
      </header>

      {featuredImage?.url && (
        <Image
          src={featuredImage.url}
          alt={featuredImage.alt || article.title}
          width={featuredImage.width || 1600}
          height={featuredImage.height || 1000}
          sizes="(max-width: 52rem) 100vw, 52rem"
          className={styles.heroImage}
          priority
        />
      )}

      {article.content ? (
        <div className={styles.richText}>
          <RichText data={article.content} />
        </div>
      ) : (
        <p className={styles.richText}>Artikkelen er ikke skrevet ennå.</p>
      )}
    </article>
  )
}
