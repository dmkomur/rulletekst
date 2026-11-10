import type { CollectionConfig } from 'payload'
import { isValidSlug, slugify } from '@/utilities/slugify'
import { authenticatedContentAccess, ownContentOrAdminAccess } from '@/access/authoredContent'

export const Reviews: CollectionConfig = {
  slug: 'reviews',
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
      label: 'Tittel på anmeldelsen',
    },
    {
      name: 'movieUrl',
      type: 'text',
      label: 'Lenke til filmen',
      validate: (value: unknown) =>
        !value ||
        (typeof value === 'string' && /^https?:\/\/\S+$/i.test(value)) ||
        'Oppgi en lenke som begynner med http:// eller https://.',
      admin: {
        description:
          'Valgfri ekstern lenke til filmen. Bruk slug-feltet for anmeldelsens interne adresse.',
      },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      label: 'Intern slug',
      validate: (value: unknown) =>
        isValidSlug(value) || 'Bruk små bokstaver, tall og bindestreker uten mellomrom.',
      admin: {
        description: 'Intern adresse /reviews/slug. Genereres fra anmeldelsens tittel.',
      },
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
      label: 'Forsidebilde',
    },
    {
      name: 'content',
      type: 'richText',
      label: 'Anmeldelsestekst',
    },
    {
      name: 'movieDetails',
      type: 'group',
      label: 'Filmfakta',
      fields: [
        {
          name: 'movieTitle',
          type: 'text',
          label: 'Filmtittel',
        },
        {
          name: 'director',
          type: 'text',
          label: 'Regissør',
        },
        {
          name: 'releaseYear',
          type: 'number',
          label: 'Utgivelsesår',
        },
        {
          name: 'rating',
          type: 'number',
          min: 1,
          max: 6,
          label: 'Terningkast (1–6)',
        },
        {
          name: 'duration',
          type: 'number',
          label: 'Film lengde (minutter)',
        },
        {
          name: 'ageLimit',
          type: 'select',
          label: 'Aldersgrense',
          options: [
            { label: 'A', value: 'A' },
            { label: '6 år', value: '6' },
            { label: '9 år', value: '9' },
            { label: '12 år', value: '12' },
            { label: '15 år', value: '15' },
            { label: '18 år', value: '18' },
          ],
        },
        {
          name: 'cast',
          type: 'text',
          label: 'Hovedroller (skuespillere)',
        },
      ],
    },
  ],
}
