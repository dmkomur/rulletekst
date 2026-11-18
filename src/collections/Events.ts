import type { CollectionConfig } from 'payload'
import { isValidSlug, slugify } from '@/utilities/slugify'
import { adminContentAccess } from '@/access/authoredContent'

export const Events: CollectionConfig = {
  slug: 'events',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'eventDate', 'location'],
  },
  access: {
    read: () => true,
    create: adminContentAccess,
    update: adminContentAccess,
    delete: adminContentAccess,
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
    afterDelete: [
      async ({ doc, req }) => {
        await req.payload.delete({
          collection: 'event-registrations',
          where: { event: { equals: doc.id } },
          overrideAccess: true,
        })
        return doc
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
      name: 'ageLimit',
      type: 'select',
      defaultValue: 'A',
      required: true,
      label: 'Aldersgrense',
      options: [
        { label: 'Alle aldre', value: 'A' },
        { label: '6 år', value: '6' },
        { label: '9 år', value: '9' },
        { label: '12 år', value: '12' },
        { label: '15 år', value: '15' },
        { label: '18 år', value: '18' },
      ],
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
