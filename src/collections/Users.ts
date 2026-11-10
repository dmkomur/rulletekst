import type { CollectionConfig } from 'payload'
import { adminContentAccess, ownUserOrAdminAccess } from '@/access/authoredContent'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'name',
  },
  auth: true,
  access: {
    read: ownUserOrAdminAccess,
    create: adminContentAccess,
    update: ({ req, id }) => req.user?.role === 'admin' || Boolean(req.user && req.user.id === id),
    delete: adminContentAccess,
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
      access: {
        update: ({ req }) => req.user?.role === 'admin',
      },
    },
    {
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
      label: 'Profilbilde',
    },
  ],
}
