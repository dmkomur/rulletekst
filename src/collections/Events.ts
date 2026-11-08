import type { CollectionConfig } from 'payload'
import { isValidSlug, slugify } from '@/utilities/slugify'

export const Events: CollectionConfig = {
  slug: 'events',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'eventDate', 'location'],
  },
  access: {
    read: () => true,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data && !data.slug && typeof data.title === 'string') {
          data.slug = slugify(data.title)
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
      label: 'Tittel på arrangementet',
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
        description: 'Intern adresse: /events/slug. Genereres fra tittelen hvis feltet er tomt.',
      },
    },
    {
      name: 'eventDate',
      type: 'date',
      required: true,
      label: 'Dato og klokkeslett',
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'location',
      type: 'text',
      required: true,
      label: 'Sted',
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Kort beskrivelse',
    },
    {
      name: 'poster',
      type: 'upload',
      relationTo: 'media',
      label: 'Plakat for arrangementet',
    },
  ],
}
