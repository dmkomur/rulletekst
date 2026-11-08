import { test, expect } from '@playwright/test'

test.describe('Frontend', () => {
  test('shows the Norwegian homepage', async ({ page }) => {
    await page.goto('/')

    await expect(page).toHaveTitle(/Rulletekst/)
    await expect(
      page.getByRole('heading', { name: 'Filmen er slutt. Samtalen begynner.' }),
    ).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Siste anmeldelser', level: 2 })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Aktuelle artikler', level: 2 })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Rulletekst' })).toBeVisible()
  })

  test('navigation destinations render their pages', async ({ page }) => {
    const destinations = [
      { path: '/reviews', heading: 'Filmanmeldelser' },
      { path: '/articles', heading: 'Artikler' },
      { path: '/events', heading: 'Kommende visninger' },
      { path: '/about', heading: 'Om Rulletekst' },
    ]

    for (const destination of destinations) {
      const response = await page.goto(destination.path)
      expect(response?.ok()).toBe(true)
      await expect(page.getByRole('heading', { name: destination.heading, level: 1 })).toBeVisible()
    }
  })

  test('content cards link by URL slug to their detail pages', async ({ page }) => {
    await page.goto('/')

    const reviewCard = page
      .locator('section')
      .filter({ hasText: 'Siste anmeldelser' })
      .locator('article')
      .first()
    const reviewLinks = reviewCard.getByRole('link')
    await expect(reviewCard).toHaveCount(1)
    await expect(reviewLinks).toHaveCount(2)
    await expect(reviewLinks.first()).toHaveAttribute(
      'href',
      /^\/reviews\/[a-z0-9]+(?:-[a-z0-9]+)*$/,
    )
    const reviewTitle = await reviewCard.locator('h3').textContent()
    const reviewHref = await reviewLinks.last().getAttribute('href')
    await reviewLinks.last().click()
    await expect(page).toHaveURL(new RegExp(`${reviewHref}$`))
    await expect(page.locator('main h1')).toHaveText(reviewTitle ?? '')
    await expect(page.getByRole('link', { name: 'Se filmen' })).toHaveAttribute(
      'href',
      /^https?:\/\//,
    )

    await page.goto('/')
    const articleCard = page
      .locator('section')
      .filter({ hasText: 'Aktuelle artikler' })
      .locator('article')
      .first()
    const articleLinks = articleCard.getByRole('link')
    await expect(articleLinks).toHaveCount(2)
    await expect(articleLinks.last()).toHaveAttribute(
      'href',
      /^\/articles\/(?:[a-z0-9]+(?:-[a-z0-9]+)*|[a-f0-9]{24})$/i,
    )
    const articleTitle = await articleCard.locator('h3').textContent()
    const articleHref = await articleLinks.last().getAttribute('href')
    await articleLinks.last().click()
    await expect(page).toHaveURL(new RegExp(`${articleHref}$`))
    await expect(page.locator('main h1')).toHaveText(articleTitle ?? '')
  })

  test('opens the mobile menu and synchronizes the theme toggle', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')

    const viewportWidth = await page.locator('html').evaluate((element) => element.clientWidth)
    const documentWidth = await page.locator('html').evaluate((element) => element.scrollWidth)
    expect(documentWidth).toBeLessThanOrEqual(viewportWidth)

    await page.getByRole('button', { name: 'Åpne meny' }).click()
    const menu = page.getByRole('dialog', { name: 'Mobilnavigasjon' })
    await expect(menu).toBeVisible()
    const openDocumentWidth = await page.locator('html').evaluate((element) => element.scrollWidth)
    expect(openDocumentWidth).toBeLessThanOrEqual(viewportWidth)
    await expect(menu.getByRole('link', { name: 'Anmeldelser' })).toHaveAttribute(
      'href',
      '/reviews',
    )

    const themeSwitch = menu.getByRole('switch', { name: 'Bytt tema' })
    const initialTheme = await page.locator('html').getAttribute('data-theme')
    await themeSwitch.click()
    await expect(page.locator('html')).toHaveAttribute(
      'data-theme',
      initialTheme === 'dark' ? 'light' : 'dark',
    )
    await expect(themeSwitch).toHaveAttribute(
      'aria-checked',
      initialTheme === 'dark' ? 'false' : 'true',
    )

    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
  })
})
