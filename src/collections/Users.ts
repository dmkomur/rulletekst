import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'name',
  },
  auth: true,
  access: {
    read: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Fullt navn',
    },
    {
      name: 'role',
      type: 'select',
      defaultValue: 'author',
      options: [
        { label: 'Administrator', value: 'admin' },
        { label: 'Forfatter', value: 'author' },
      ],
      required: true,
      saveToJWT: true,
      label: 'Rolle',
    },
    {
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
      label: 'Profilbilde',
    },
  ],
}
