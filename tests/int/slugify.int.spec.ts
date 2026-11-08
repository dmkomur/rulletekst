import { describe, expect, it } from 'vitest'
import { isValidSlug, slugify } from '@/utilities/slugify'

describe('content URL slugs', () => {
  it('creates a readable slug from Norwegian titles', () => {
    expect(slugify('Hvor går europeisk film?')).toBe('hvor-gar-europeisk-film')
    expect(slugify('Ærlig øyeblikk på Ås')).toBe('aerlig-oyeblikk-pa-as')
  })

  it('only accepts lowercase URL-safe slugs', () => {
    expect(isValidSlug('kino-billettpriser')).toBe(true)
    expect(isValidSlug('https://example.com/movie/1')).toBe(false)
    expect(isValidSlug('Google.com')).toBe(false)
  })
})
