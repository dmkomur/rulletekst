import { Block } from 'payload'

export const EventBannerBlock: Block = {
  slug: 'eventBanner',
  labels: {
    singular: 'Banner for filmkveld',
    plural: 'Bannere for filmkveld',
  },
  fields: [
    {
      name: 'event',
      type: 'relationship',
      relationTo: 'events',
      required: true,
      label: 'Velg filmkveld',
    },
    {
      name: 'customTitle',
      type: 'text',
      label: 'Egendefinert overskrift',
    },
  ],
}

export const ReviewsGridBlock: Block = {
  slug: 'reviewsGrid',
  labels: {
    singular: 'Rutenett med anmeldelser',
    plural: 'Rutenett med anmeldelser',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      defaultValue: 'Siste anmeldelser',
      label: 'Seksjonstittel',
    },
    {
      name: 'limit',
      type: 'number',
      defaultValue: 3,
      min: 1,
      max: 12,
      label: 'Antall som skal vises',
    },
  ],
}

export const ArticlesGridBlock: Block = {
  slug: 'articlesGrid',
  labels: {
    singular: 'Rutenett med artikler',
    plural: 'Rutenett med artikler',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      defaultValue: 'Aktuelle artikler',
      label: 'Seksjonstittel',
    },
    {
      name: 'limit',
      type: 'number',
      defaultValue: 2,
      min: 1,
      max: 12,
      label: 'Antall som skal vises',
    },
  ],
}

export const defaultHomeBlocks = [
  {
    blockType: 'reviewsGrid' as const,
    title: 'Siste anmeldelser',
    limit: 3,
  },
  {
    blockType: 'articlesGrid' as const,
    title: 'Aktuelle artikler',
    limit: 3,
  },
]
