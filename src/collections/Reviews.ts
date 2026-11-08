import type { CollectionConfig } from 'payload'

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  admin: {
    useAsTitle: 'title',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Tittel på anmeldelsen',
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      label: 'URL-navn',
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      label: 'Forfatter',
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
