import { test, expect } from '@playwright/test'
import { getPayload } from 'payload'
import config from '../../src/payload.config.js'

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

      const currentNavigationItem = page.locator(
        'header nav[aria-label="Hovednavigasjon"] a[aria-current="page"]',
      )
      if (await currentNavigationItem.count()) {
        await expect(currentNavigationItem).toBeVisible()
      }

      if (destination.path !== '/about') {
        const firstCardHeading = page.locator('main section a[class*="card"] h2').first()
        if (await firstCardHeading.count()) {
          await expect(firstCardHeading).toBeVisible()
        }
      }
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
    await expect(page.locator('main article header')).toContainText(/Skrevet av: .+/)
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
    await expect(page.locator('main article header')).toContainText(/Skrevet av: .+/)
  })

  test('listing pages limit each server-rendered result set to twelve cards', async ({ page }) => {
    for (const path of ['/reviews', '/articles', '/events']) {
      await page.goto(path)
      const cardCount = await page.locator('main section a[class*="card"]').count()
      expect(cardCount).toBeLessThanOrEqual(12)

      await page.goto(`${path}?page=999999`)
      await expect(page).not.toHaveURL(/page=999999/)
      const fallbackCards = page.locator('main section a[class*="card"]')
      const fallbackCardCount = await fallbackCards.count()
      expect(fallbackCardCount).toBeLessThanOrEqual(12)

      if (fallbackCardCount === 1) {
        const grid = page.locator('main section div[class*="grid"]').first()
        const [gridBounds, cardBounds] = await Promise.all([
          grid.boundingBox(),
          fallbackCards.first().boundingBox(),
        ])

        if (gridBounds && cardBounds && gridBounds.width > 600) {
          expect(cardBounds.width).toBeLessThan(gridBounds.width * 0.75)
        }
      }
    }
  })

  test('event registration confirms sign-up and identifies duplicate email for the same event', async ({
    page,
  }) => {
    const payload = await getPayload({ config })
    const uniqueId = Date.now().toString()
    const event = await payload.create({
      collection: 'events',
      data: {
        title: `Registration test event ${uniqueId}`,
        slug: `registration-test-${uniqueId}`,
        eventDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        location: 'Test location',
        ageLimit: '15',
        description: 'A test event for registration.',
      },
    })
    const anotherEvent = await payload.create({
      collection: 'events',
      data: {
        title: `Another registration test event ${uniqueId}`,
        slug: `another-registration-test-${uniqueId}`,
        eventDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        location: 'Another test location',
        ageLimit: 'A',
      },
    })
    const email = `Guest-${uniqueId}@Example.com`

    try {
      await page.goto(`/events/${event.slug}`)
      const registerButton = page.getByRole('button', { name: /Meld deg på/ })
      const eventHeader = page.locator('main article header')
      await expect(registerButton).toBeVisible()
      await expect(eventHeader.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(eventHeader).toContainText('Aldersgrense: 15 år')
      const headerButtonOrder = await eventHeader.evaluate((header) => {
        const title = header.querySelector('h1')
        const button = header.querySelector('button')
        const facts = header.querySelector('time')
        return Boolean(
          title &&
          button &&
          facts &&
          title.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING &&
          button.compareDocumentPosition(facts) & Node.DOCUMENT_POSITION_FOLLOWING,
        )
      })
      expect(headerButtonOrder).toBe(true)
      await registerButton.hover()
      await expect(registerButton).not.toHaveCSS('transform', 'none')
      await registerButton.click()

      const dialog = page.getByRole('dialog', { name: 'Meld deg på' })
      await expect(dialog).toBeVisible()
      await expect(dialog.locator('input[name="name"]')).toBeFocused()
      await expect(dialog).toHaveCSS('border-radius', '16px')
      const closeButton = dialog.getByRole('button', { name: 'Lukk påmeldingsvindu' })
      await closeButton.hover()
      await expect(closeButton).not.toHaveCSS('transform', 'none')
      await page.keyboard.press('Shift+Tab')
      await expect(closeButton).toBeFocused()
      await expect(closeButton).toHaveCSS('outline-style', 'solid')
      const submitButton = dialog.getByRole('button', { name: 'Bekreft påmelding' })
      await expect(submitButton).toBeDisabled()
      await expect(dialog.getByLabel('Navn')).toHaveAttribute('required', '')
      await expect(dialog.getByLabel('E-postadresse')).toHaveAttribute('required', '')
      const ageConfirmation = dialog.getByRole('checkbox', {
        name: 'Jeg bekrefter at jeg oppfyller aldersgrensen på 15 år for denne visningen.',
      })
      await expect(ageConfirmation).toHaveAttribute('required', '')
      await page.getByLabel('Navn').focus()
      const backdropColor = await dialog.evaluate(
        (element) => getComputedStyle(element, '::backdrop').backgroundColor,
      )
      expect(backdropColor).toContain('rgba(0, 0, 0')

      await dialog.getByLabel('Navn').fill('Test Participant')
      await expect(submitButton).toBeDisabled()
      await dialog.getByLabel('E-postadresse').fill(email)
      await expect(submitButton).toBeDisabled()
      const missingAgeConfirmation = await page.request.post(
        'http://localhost:3000/api/event-registrations/register',
        {
          data: { eventId: event.id, name: 'Test Participant', email },
        },
      )
      expect(missingAgeConfirmation.status()).toBe(400)
      await ageConfirmation.check()
      await expect(submitButton).toBeEnabled()
      await submitButton.click()
      await expect(dialog.getByRole('status')).toHaveText(
        'Du er påmeldt! Vi gleder oss til å se deg.',
      )
      const savedRegistration = await payload.find({
        collection: 'event-registrations',
        where: { event: { equals: event.id } },
        limit: 1,
        overrideAccess: true,
      })
      expect(savedRegistration.docs[0]?.ageConfirmed).toBe(true)

      const duplicateResponse = await page.request.post(
        'http://localhost:3000/api/event-registrations/register',
        {
          data: {
            eventId: event.id,
            name: 'Another Name',
            email: email.toLowerCase(),
            ageConfirmed: true,
          },
        },
      )
      expect(duplicateResponse.status()).toBe(409)
      await expect(dialog.getByRole('button', { name: 'Lukk påmeldingsvindu' })).toBeVisible()

      const anotherEventResponse = await page.request.post(
        'http://localhost:3000/api/event-registrations/register',
        {
          data: { eventId: anotherEvent.id, name: 'Test Participant', email },
        },
      )
      expect(anotherEventResponse.status()).toBe(201)

      const directCreateResponse = await page.request.post(
        'http://localhost:3000/api/event-registrations',
        {
          data: {
            event: event.id,
            name: 'Bypass Attempt',
            email: `bypass-${uniqueId}@example.com`,
          },
        },
      )
      expect(directCreateResponse.status()).toBe(403)

      const publicListResponse = await page.request.get(
        'http://localhost:3000/api/event-registrations',
      )
      expect(publicListResponse.status()).toBe(403)

      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
    } finally {
      await payload.delete({
        collection: 'event-registrations',
        where: { event: { in: [event.id, anotherEvent.id] } },
        overrideAccess: true,
      })
      await payload.delete({ collection: 'events', id: event.id, overrideAccess: true })
      await payload.delete({ collection: 'events', id: anotherEvent.id, overrideAccess: true })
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
    await expect(closeButton).toBeFocused()
    await expect(menu.getByRole('link', { name: 'Hjem' })).toHaveAttribute('aria-current', 'page')
    await expect(closeButton).toHaveCSS('width', '48px')
    await expect(closeButton).toHaveCSS('height', '48px')
    await expect(closeButton.locator('span span')).toHaveCount(2)
    await page.keyboard.press('Tab')
    await expect(menu.getByRole('link', { name: 'Hjem' })).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(closeButton).toBeFocused()
    await expect(closeButton).toHaveCSS('outline-style', 'solid')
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
    await themeSwitch.hover()
    await expect(themeSwitch).not.toHaveCSS('background-color', 'rgb(57, 57, 57)')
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

  test('respects reduced-motion preferences and preserves visible focus', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')

    await page.keyboard.press('Tab')
    const logo = page.getByRole('link', { name: 'Rulletekst' })
    await expect(logo).toBeFocused()
    await expect(logo).toHaveCSS('outline-style', 'solid')

    const dust = page.locator('#main-content > div > section').first().locator('[class*="dust"]')
    await expect
      .poll(() => dust.evaluate((element) => getComputedStyle(element, '::before').animationName))
      .toBe('none')

    const heroLink = page.getByRole('link', { name: /Utforsk anmeldelser/ })
    await heroLink.hover()
    await expect(heroLink).toHaveCSS('transform', 'none')

    const card = page.locator('main section a[class*="card"]').first()
    if (await card.count()) {
      await card.hover()
      await expect(card).toHaveCSS('transform', 'none')
      const image = card.locator('img')
      if (await image.count()) {
        await expect(image).toHaveCSS('transform', 'none')
      }
    }
  })
})
