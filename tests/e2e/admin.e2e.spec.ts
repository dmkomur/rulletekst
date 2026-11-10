import { test, expect } from '@playwright/test'
import { getPayload } from 'payload'
import config from '../../src/payload.config.js'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

test.describe('Admin Panel', () => {
  test.beforeAll(async () => {
    await seedTestUser()
  })

  test.afterAll(async () => {
    await cleanupTestUser()
  })

  test.beforeEach(async ({ page }) => {
    await login({ page, user: testUser })
  })

  test('can navigate to dashboard', async ({ page }) => {
    await page.goto('http://localhost:3000/admin')
    await expect(page).toHaveURL('http://localhost:3000/admin')
    const dashboardArtifact = page.locator('span[title="Dashboard"]').first()
    await expect(dashboardArtifact).toBeVisible()
  })

  test('can navigate to list view', async ({ page }) => {
    await page.goto('http://localhost:3000/admin/collections/users')
    await expect(page).toHaveURL(/\/admin\/collections\/users(?:\?|$)/)
    const listViewArtifact = page.locator('h1', { hasText: 'Users' }).first()
    await expect(listViewArtifact).toBeVisible()
  })

  test('authors cannot create other user accounts', async ({ page }) => {
    await page.goto('http://localhost:3000/admin/collections/users/create')
    await expect(
      page.getByRole('heading', {
        name: 'Unauthorized, you must be logged in to make this request.',
      }),
    ).toBeVisible()
  })

  test('authors cannot publish or edit content under another author', async ({ page }) => {
    const payload = await getPayload({ config })
    const uniqueId = Date.now().toString()
    const foreignUser = await payload.create({
      collection: 'users',
      data: {
        name: 'Another Author',
        role: 'author',
        email: `another-author-${uniqueId}@example.com`,
        password: 'test-password',
      },
    })
    const foreignArticle = await payload.create({
      collection: 'articles',
      data: {
        title: `Another author's article ${uniqueId}`,
        slug: `another-authors-article-${uniqueId}`,
        author: foreignUser.id,
      },
    })
    const attemptedSlug = `forged-author-${uniqueId}`
    const attemptedReviewSlug = `forged-review-${uniqueId}`
    const signedInUser = await payload.find({
      collection: 'users',
      where: { email: { equals: testUser.email } },
      limit: 1,
    })

    try {
      const createResponse = await page.request.post('http://localhost:3000/api/articles', {
        data: {
          title: `Attempted forged article ${uniqueId}`,
          slug: attemptedSlug,
          author: foreignUser.id,
        },
      })
      expect(createResponse.status()).toBe(201)
      const createdArticle = await createResponse.json()
      const createdAuthorId =
        typeof createdArticle.doc.author === 'string'
          ? createdArticle.doc.author
          : createdArticle.doc.author.id
      expect(createdAuthorId).toBe(signedInUser.docs[0]?.id)

      const reviewResponse = await page.request.post('http://localhost:3000/api/reviews', {
        data: {
          title: `Attempted forged review ${uniqueId}`,
          slug: attemptedReviewSlug,
          author: foreignUser.id,
        },
      })
      expect(reviewResponse.status()).toBe(201)
      const createdReview = await reviewResponse.json()
      const createdReviewAuthorId =
        typeof createdReview.doc.author === 'string'
          ? createdReview.doc.author
          : createdReview.doc.author.id
      expect(createdReviewAuthorId).toBe(signedInUser.docs[0]?.id)

      const updateResponse = await page.request.patch(
        `http://localhost:3000/api/articles/${foreignArticle.id}`,
        { data: { title: `Unauthorized edit ${uniqueId}` } },
      )
      expect(updateResponse.status()).toBe(403)

      const createUserResponse = await page.request.post('http://localhost:3000/api/users', {
        data: {
          name: 'Unexpected User',
          role: 'admin',
          email: `unexpected-${uniqueId}@example.com`,
          password: 'test-password',
        },
      })
      expect(createUserResponse.status()).toBe(403)

      const eventCreateResponse = await page.request.post('http://localhost:3000/api/events', {
        data: {
          title: `Author-created event ${uniqueId}`,
          slug: `author-created-event-${uniqueId}`,
          eventDate: new Date(Date.now() + 60_000).toISOString(),
          location: 'Test location',
        },
      })
      expect(eventCreateResponse.status()).toBe(403)

      const roleChangeResponse = await page.request.patch(
        `http://localhost:3000/api/users/${signedInUser.docs[0]?.id}`,
        { data: { role: 'admin' } },
      )
      expect(roleChangeResponse.ok()).toBe(true)
      const updatedUser = await roleChangeResponse.json()
      expect(updatedUser.doc.role).toBe('author')
    } finally {
      await payload.delete({
        collection: 'articles',
        where: { slug: { in: [attemptedSlug, foreignArticle.slug] } },
      })
      await payload.delete({
        collection: 'reviews',
        where: { slug: { equals: attemptedReviewSlug } },
      })
      await payload.delete({ collection: 'users', id: foreignUser.id })
    }
  })
})
