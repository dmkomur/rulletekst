import type { CollectionConfig } from 'payload'
import { isValidSlug, slugify } from '@/utilities/slugify'
import { authenticatedContentAccess, ownContentOrAdminAccess } from '@/access/authoredContent'

export const Articles: CollectionConfig = {
  slug: 'articles',
  admin: {
    useAsTitle: 'title',
  },
  access: {
    read: () => true,
    create: authenticatedContentAccess,
    update: ownContentOrAdminAccess,
    delete: ownContentOrAdminAccess,
  },
  hooks: {
    beforeValidate: [
      ({ data, req }) => {
        if (data && !data.slug && typeof data.title === 'string') {
          data.slug = slugify(data.title)
        }
        if (data && req.user?.role === 'author') {
          data.author = req.user.id
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Artikkel Tittel',
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      label: 'Slug',
      validate: (value: unknown) =>
        isValidSlug(value) || 'Bruk små bokstaver, tall og bindestreker uten mellomrom.',
      admin: {
        description: 'Intern adresse: /articles/slug. Genereres fra tittelen hvis feltet er tomt.',
      },
    },
    {
      name: 'subtitle',
      type: 'text',
      label: 'Undertittel / Forsmak',
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      label: 'Forfatter',
      admin: {
        condition: (_data, _siblingData, { user }) => user?.role === 'admin',
      },
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Bilde til artikkelen',
    },
    {
      name: 'content',
      type: 'richText',
      label: 'Artikkelinnhold (tekst og bilder)',
    },
  ],
}
