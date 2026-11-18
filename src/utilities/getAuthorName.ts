import type { Payload } from 'payload'
import type { User } from '@/payload-types'

export async function getAuthorName(
  payload: Payload,
  author: string | User | null | undefined,
): Promise<string | null> {
  const authorId = typeof author === 'string' ? author : author?.id

  if (!authorId) {
    return null
  }

  if (author && typeof author === 'object' && author.name) {
    return author.name
  }

  const user = await payload.findByID({
    collection: 'users',
    id: authorId,
    depth: 0,
    overrideAccess: true,
  })

  return user.name || null
}
