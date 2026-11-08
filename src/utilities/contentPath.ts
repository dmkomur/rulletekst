import { isValidSlug } from './slugify'

type ContentCollection = 'articles' | 'events' | 'reviews'

export function getContentPath(collection: ContentCollection, slug: string, id: string): string {
  const segment = isValidSlug(slug) ? slug : id
  return `/${collection}/${encodeURIComponent(segment)}`
}
