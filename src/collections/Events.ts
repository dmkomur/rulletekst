import type { CollectionConfig } from 'payload'

export const Events: CollectionConfig = {
  slug: 'events',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'eventDate', 'location'],
  },
  access: {
    read: () => true,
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
      label: 'URL-navn',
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
