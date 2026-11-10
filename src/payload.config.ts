import { buildConfig } from 'payload'
import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Reviews } from './collections/Reviews'
import { Events } from './collections/Events'
import { Articles } from './collections/Articles'
import { EventRegistrations } from './collections/EventRegistrations'
import { Home } from './globals/Home'
import {
  down as migrateReviewsDown,
  up as migrateReviewsUp,
} from './migrations/20261108105000_reviews_slug_and_movie_url'
const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const payloadSecret = process.env.PAYLOAD_SECRET

if (!payloadSecret) {
  throw new Error('PAYLOAD_SECRET must be set before starting Payload CMS.')
}

export default buildConfig({
  admin: {
    user: Users.slug,
  },
  collections: [Users, Media, Reviews, Events, Articles, EventRegistrations],
  globals: [Home],
  editor: lexicalEditor({}),
  secret: payloadSecret,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URI || 'mongodb://127.0.0.1:27017/rulletekst',
    migrationDir: path.resolve(dirname, 'migrations'),
    prodMigrations: [
      {
        name: '20261108105000_reviews_slug_and_movie_url',
        up: migrateReviewsUp,
        down: migrateReviewsDown,
      },
    ],
  }),
})
