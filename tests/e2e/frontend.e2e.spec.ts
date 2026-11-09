import { test, expect } from '@playwright/test'

test.describe('Frontend', () => {
  test('shows the Norwegian homepage', async ({ page }) => {
    await page.goto('/')

    await expect(page).toHaveTitle(/Rulletekst/)
    await expect(
      page.getByRole('heading', { name: 'Blikk for film. Rom for samtale.' }),
    ).toBeVisible()
    await expect(page.getByRole('link', { name: /Utforsk anmeldelser/ })).toHaveAttribute(
      'href',
      '/reviews',
    )
    const hero = page.locator('#main-content > div > section').first()
    await expect(hero).toHaveCSS('background-image', /kino\.jpg/)
    const { heroWidth, viewportWidth } = await hero.evaluate((element) => ({
      heroWidth: element.getBoundingClientRect().width,
      viewportWidth: document.documentElement.clientWidth,
    }))
    expect(heroWidth).toBe(viewportWidth)
    const dust = hero.locator('[class*="dust"]')
    const dustDurations = await dust.evaluate((element) => ({
      foregroundName: getComputedStyle(element, '::before').animationName,
      backgroundName: getComputedStyle(element, '::after').animationName,
      foreground: getComputedStyle(element, '::before').animationDuration,
      background: getComputedStyle(element, '::after').animationDuration,
      foregroundFilter: getComputedStyle(element, '::before').filter,
      backgroundFilter: getComputedStyle(element, '::after').filter,
    }))
    expect(dustDurations.foregroundName).toContain('dust-swirl')
    expect(dustDurations.backgroundName).toContain('dust-swirl-reverse')
    expect(dustDurations.foreground).toBe('72s')
    expect(dustDurations.background).toBe('94s')
    expect(dustDurations.foregroundFilter).toContain('brightness')
    expect(dustDurations.backgroundFilter).toContain('brightness')
    const initialParticlePositions = await dust.evaluate((element) => [
      getComputedStyle(element, '::before').backgroundPosition,
      getComputedStyle(element, '::after').backgroundPosition,
    ])
    await page.waitForTimeout(1000)
    const updatedParticlePositions = await dust.evaluate((element) => [
      getComputedStyle(element, '::before').backgroundPosition,
      getComputedStyle(element, '::after').backgroundPosition,
    ])
    expect(updatedParticlePositions).not.toEqual(initialParticlePositions)
    await expect(page.getByRole('heading', { name: 'Siste anmeldelser', level: 2 })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Aktuelle artikler', level: 2 })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Rulletekst' })).toBeVisible()
  })

  test('navigation destinations render their pages', async ({ page }) => {
    const destinations = [
      { path: '/reviews', heading: 'Filmanmeldelser' },
      { path: '/articles', heading: 'Artikler' },
      { path: '/events', heading: 'Kommende visninger' },
      { path: '/about', heading: 'Filmen slutter. Samtalen fortsetter.' },
    ]

    for (const destination of destinations) {
      const response = await page.goto(destination.path)
      expect(response?.ok()).toBe(true)
      await expect(page.getByRole('heading', { name: destination.heading, level: 1 })).toBeVisible()
    }
  })

  test('about page explains the club and shows a sample film discussion', async ({ page }) => {
    await page.goto('/about')

    await expect(
      page.getByRole('heading', { name: 'Filmen slutter. Samtalen fortsetter.', level: 1 }),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { name: 'Hvorfor er det så interessant?' }),
    ).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Én visning. Fire lesninger.' })).toBeVisible()
    await expect(page.getByText('Etter visningen · In Bruges')).toBeVisible()
    await expect(page.getByText('Les hva vi har skrevet')).toBeVisible()
    await expect(page.getByRole('link', { name: /Les anmeldelser/ })).toHaveAttribute(
      'href',
      '/reviews',
    )
  })

  test('content cards link by URL slug to their detail pages', async ({ page }) => {
    await page.goto('/')

    const reviewCard = page
      .locator('section')
      .filter({ hasText: 'Siste anmeldelser' })
      .locator('a[class*="card"]')
      .first()
    const reviewLinks = reviewCard.getByRole('link')
    await expect(reviewCard).toHaveCount(1)
    await expect(reviewLinks).toHaveCount(0)
    await expect(reviewCard).toHaveAttribute('href', /^\/reviews\/[a-z0-9]+(?:-[a-z0-9]+)*$/)
    const reviewTitle = await reviewCard.locator('h3').textContent()
    const reviewHref = await reviewCard.getAttribute('href')
    await reviewCard.click()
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
      .locator('a[class*="card"]')
      .first()
    await expect(articleCard).toHaveAttribute(
      'href',
      /^\/articles\/(?:[a-z0-9]+(?:-[a-z0-9]+)*|[a-f0-9]{24})$/i,
    )
    const articleTitle = await articleCard.locator('h3').textContent()
    const articleHref = await articleCard.getAttribute('href')
    await articleCard.click()
    await expect(page).toHaveURL(new RegExp(`${articleHref}$`))
    await expect(page.locator('main h1')).toHaveText(articleTitle ?? '')
  })

  test('listing pages limit each server-rendered result set to twelve cards', async ({ page }) => {
    for (const path of ['/reviews', '/articles', '/events']) {
      await page.goto(path)
      const cardCount = await page.locator('main section a[class*="card"]').count()
      expect(cardCount).toBeLessThanOrEqual(12)

      await page.goto(`${path}?page=999999`)
      await expect(page).not.toHaveURL(/page=999999/)
      const fallbackCardCount = await page.locator('main section a[class*="card"]').count()
      expect(fallbackCardCount).toBeLessThanOrEqual(12)
    }
  })

  test('keeps content width stable across routes with different scroll heights', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    const widths: Array<{
      viewport: number
      headerWidth: number
      contentLeft: number
      contentWidth: number
      navCenterOffset: number
    }> = []

    for (const path of ['/', '/reviews', '/reviews/yes-we-can', '/events']) {
      await page.goto(path)
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      )
      widths.push(
        await page
          .locator('header')
          .first()
          .evaluate((header) => {
            const headerBounds = header.getBoundingClientRect()
            const contentBounds = header.firstElementChild!.getBoundingClientRect()
            const navBounds = header.querySelector('nav')!.getBoundingClientRect()
            return {
              viewport: document.documentElement.clientWidth,
              headerWidth: headerBounds.width,
              contentLeft: contentBounds.left,
              contentWidth: contentBounds.width,
              navCenterOffset: Math.abs(
                navBounds.left + navBounds.width / 2 - (headerBounds.left + headerBounds.width / 2),
              ),
            }
          }),
      )
    }

    expect(widths.every((measurement) => measurement.viewport === widths[0].viewport)).toBe(true)
    expect(widths.every((measurement) => measurement.headerWidth === widths[0].headerWidth)).toBe(
      true,
    )
    expect(widths.every((measurement) => measurement.contentLeft === widths[0].contentLeft)).toBe(
      true,
    )
    expect(widths.every((measurement) => measurement.contentWidth === widths[0].contentWidth)).toBe(
      true,
    )
    expect(widths.every((measurement) => measurement.navCenterOffset <= 1)).toBe(true)
  })

  test('opens the mobile menu and synchronizes the theme toggle', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ colorScheme: 'light' })
    await page.addInitScript(() => localStorage.removeItem('theme'))
    await page.goto('/')

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

    const viewportWidth = await page.locator('html').evaluate((element) => element.clientWidth)
    const documentWidth = await page.locator('html').evaluate((element) => element.scrollWidth)
    expect(documentWidth).toBeLessThanOrEqual(viewportWidth)

    await page.getByRole('button', { name: 'Åpne meny' }).click()
    const menu = page.getByRole('dialog', { name: 'Mobilnavigasjon' })
    await expect(menu).toBeVisible()
    const closeButton = menu.getByRole('button', { name: 'Lukk meny' })
    await expect(closeButton).toHaveCSS('width', '48px')
    await expect(closeButton).toHaveCSS('height', '48px')
    await expect(closeButton.locator('span span')).toHaveCount(2)
    const openDocumentWidth = await page.locator('html').evaluate((element) => element.scrollWidth)
    expect(openDocumentWidth).toBeLessThanOrEqual(viewportWidth)
    await expect(menu.getByRole('link', { name: 'Anmeldelser' })).toHaveAttribute(
      'href',
      '/reviews',
    )

    const themeSwitch = menu.getByRole('switch', { name: 'Bytt tema' })
    const initialTheme = await page.locator('html').getAttribute('data-theme')
    const darkDustColor = await page
      .locator('#main-content > div > section')
      .first()
      .locator('[class*="dust"]')
      .evaluate((element) => getComputedStyle(element, '::before').backgroundImage)
    await themeSwitch.click()
    await expect(page.locator('html')).toHaveAttribute(
      'data-theme',
      initialTheme === 'dark' ? 'light' : 'dark',
    )
    await expect(page.getByRole('link', { name: /Utforsk anmeldelser/ })).toHaveCSS(
      'color',
      'rgb(244, 244, 240)',
    )
    const lightDustColor = await page
      .locator('#main-content > div > section')
      .first()
      .locator('[class*="dust"]')
      .evaluate((element) => getComputedStyle(element, '::before').backgroundImage)
    expect(lightDustColor).not.toBe(darkDustColor)
    await expect(themeSwitch).toHaveAttribute(
      'aria-checked',
      initialTheme === 'dark' ? 'false' : 'true',
    )

    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
  })
})
