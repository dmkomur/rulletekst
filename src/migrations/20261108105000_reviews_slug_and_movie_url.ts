import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb'
import type { ObjectId } from 'mongodb'
import { isValidSlug, slugify } from '@/utilities/slugify'

type ReviewRecord = {
  _id: ObjectId
  title?: string
  slug?: string
  movieUrl?: string
  createdAt?: Date | string
}

function isHttpUrl(value: unknown): value is string {
  return typeof value === 'string' && /^https?:\/\/\S+$/i.test(value)
}

export async function up({ payload, session }: MigrateUpArgs): Promise<void> {
  const reviews = payload.db.collections.reviews.collection
  const records = (await reviews.find({}, { session }).toArray()) as ReviewRecord[]
  const reservedSlugs = new Set(
    records.filter((record) => isValidSlug(record.slug)).map((r) => r.slug!),
  )
  const usedSlugs = new Set<string>()

  records.sort((a, b) => String(a.createdAt ?? '').localeCompare(String(b.createdAt ?? '')))

  for (const record of records) {
    let slug = record.slug

    if (!isValidSlug(slug) || usedSlugs.has(slug)) {
      const base = slugify(record.title ?? '') || `review-${String(record._id)}`
      slug = base
      let suffix = 2
      while (usedSlugs.has(slug) || (reservedSlugs.has(slug) && slug !== record.slug)) {
        slug = `${base}-${suffix}`
        suffix += 1
      }
    }

    usedSlugs.add(slug)
    const update: Record<string, unknown> = { slug }
    if (!record.movieUrl && isHttpUrl(record.slug)) update.movieUrl = record.slug

    if (slug !== record.slug || update.movieUrl) {
      await reviews.updateOne({ _id: record._id }, { $set: update }, { session })
    }
  }
}

export async function down({ payload, session }: MigrateDownArgs): Promise<void> {
  const reviews = payload.db.collections.reviews.collection
  const records = (await reviews
    .find({ movieUrl: { $exists: true } }, { session })
    .toArray()) as ReviewRecord[]

  for (const record of records) {
    if (isHttpUrl(record.movieUrl)) {
      await reviews.updateOne(
        { _id: record._id },
        { $set: { slug: record.movieUrl }, $unset: { movieUrl: '' } },
        { session },
      )
    }
  }
}
