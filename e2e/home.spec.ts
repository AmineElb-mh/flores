import { expect, test, type Page } from '@playwright/test'

const SECTIONS = ['#collectie', '#momenten', '#volg-ons', '#flowerbar', '#fotos']

const counterLabel = (page: Page) => page.locator('#collectie span[aria-hidden="true"]').filter({ hasText: / rozen$/ }).first()
const shownCount = async (page: Page) => Number(((await counterLabel(page).textContent()) ?? '').replace(/\D/g, ''))

/** Homepage is een lazy chunk: wacht tot de secties er staan. */
const openHome = async (page: Page) => {
  await page.goto('/')
  await expect(page.locator('#collectie')).toBeAttached()
}

/** Scrolt zonder snap-correctie: zet snap even uit zodat de test een tussenstand kan meten. */
const scrollFreely = (page: Page, sectionSel: string, vhFraction: number) =>
  page.evaluate(
    ([sel, f]) => {
      document.documentElement.classList.remove('snap-page')
      const top = document.querySelector(sel as string)!.getBoundingClientRect().top + scrollY
      scrollTo(0, top - innerHeight * (f as number))
    },
    [sectionSel, vhFraction] as const,
  )

test('scroll-snap staat aan: hero en elke sectie snappen onder de vaste header', async ({ page }) => {
  await openHome(page)
  await expect(page.locator('html')).toHaveClass(/snap-page/)
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType)).toBe('y mandatory')
  expect(await page.locator('#top').evaluate((e) => getComputedStyle(e).scrollSnapAlign)).toBe('start')
  for (const sel of ['#top', ...SECTIONS]) {
    const css = await page.locator(sel).evaluate((e) => ({ a: getComputedStyle(e).scrollSnapAlign, s: getComputedStyle(e).scrollSnapStop }))
    expect(css, sel).toEqual({ a: 'start', s: 'always' })
  }
  expect(await page.locator('footer').evaluate((e) => getComputedStyle(e).scrollSnapAlign)).toBe('end')
})

test('snap hoort alleen bij de homepage', async ({ page }) => {
  await openHome(page)
  await page.getByRole('link', { name: 'FLORES. — naar de homepage' }).click()
  await page.goto('/configurator')
  await expect(page.locator('html')).not.toHaveClass(/snap-page/)
})

test('de header blijft altijd zichtbaar, ook diep in de pagina', async ({ page }) => {
  await openHome(page)
  await page.locator('#flowerbar').scrollIntoViewIfNeeded()
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
  const header = page.locator('header')
  await expect(header).toBeInViewport({ ratio: 1 })
  expect(Math.round(await header.evaluate((e) => e.getBoundingClientRect().top))).toBe(0)
  await expect(page.getByRole('link', { name: /Winkelwagen/ })).toBeInViewport()
})

test('de header blijft ook op de configurator zichtbaar', async ({ page }) => {
  await page.goto('/configurator')
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
  expect(Math.round(await page.locator('header').evaluate((e) => e.getBoundingClientRect().top))).toBe(0)
})

test('een sectie snapt precies onder de header (geen inhoud erachter)', async ({ page }) => {
  await openHome(page)
  await page.locator('#momenten').scrollIntoViewIfNeeded()
  const headerH = Math.round(await page.locator('header').evaluate((e) => e.getBoundingClientRect().height))
  await expect
    .poll(() => page.locator('#momenten').evaluate((e) => Math.round(e.getBoundingClientRect().top)), { timeout: 5000 })
    .toBe(headerH)
})

test('sectie-navigatie (alleen desktop) scrollt naar de sectie en volgt de scroll', async ({ page, isMobile }) => {
  await openHome(page)
  const nav = page.getByRole('navigation', { name: 'Secties' })
  if (isMobile) {
    await expect(nav).toBeHidden()
    return
  }
  await expect(nav.getByRole('button', { name: 'Start' })).toHaveAttribute('aria-current', 'true')
  const headerH = Math.round(await page.locator('header').evaluate((e) => e.getBoundingClientRect().height))

  await nav.getByRole('button', { name: 'Momenten' }).click()
  await expect
    .poll(() => page.locator('#momenten').evaluate((e, h) => Math.abs(Math.round(e.getBoundingClientRect().top) - h), headerH), { timeout: 5000 })
    .toBeLessThanOrEqual(2)
  await expect(nav.getByRole('button', { name: 'Momenten' })).toHaveAttribute('aria-current', 'true')

  await nav.getByRole('button', { name: 'Start' }).click()
  await expect.poll(() => page.evaluate(() => scrollY), { timeout: 5000 }).toBe(0)
})

test('aantal-pillen staan gelijk verdeeld: op mobiel 4 + 3, niet 6 + 1', async ({ page, isMobile }) => {
  await openHome(page)
  const radios = page.locator('#collectie').getByRole('radio')
  const rows = await radios.evaluateAll((els) => [...new Set(els.map((e) => Math.round(e.getBoundingClientRect().top)))].length)
  expect(rows).toBe(isMobile ? 2 : 1)
  if (isMobile) {
    const widths = await radios.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width)))
    // eerste rij 4 gelijke pillen, tweede rij 3 gelijke pillen
    expect(new Set(widths.slice(0, 4)).size).toBe(1)
    expect(new Set(widths.slice(4)).size).toBe(1)
  }
})

test('het boeket groeit van 1 roos naar het gekozen aantal terwijl je scrolt', async ({ page }) => {
  await openHome(page)
  // Sectie net in beeld: nog vrijwel leeg
  await scrollFreely(page, '#collectie', 0.98)
  await expect.poll(() => shownCount(page)).toBeLessThanOrEqual(2)
  // Halverwege: tussen 1 en 30
  await scrollFreely(page, '#collectie', 0.55)
  await expect.poll(async () => {
    const n = await shownCount(page)
    return n > 2 && n < 30
  }).toBe(true)
  // Op zijn plek: compleet
  await scrollFreely(page, '#collectie', 0)
  await expect.poll(() => shownCount(page)).toBe(30)
})

test('prefers-reduced-motion: boeket staat meteen compleet en er is geen parallax', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openHome(page)
  await scrollFreely(page, '#collectie', 0.98)
  await expect.poll(() => shownCount(page)).toBe(30)
  // Parallax uit: de hero-foto verschuift niet bij het scrollen
  await page.evaluate(() => scrollTo(0, 0))
  const before = await page.locator('#top picture').first().evaluate((e) => (e.parentElement as HTMLElement).style.transform || 'none')
  await page.evaluate(() => scrollTo(0, 300))
  const after = await page.locator('#top picture').first().evaluate((e) => (e.parentElement as HTMLElement).style.transform || 'none')
  expect(after).toBe(before)
})

test('de gekozen aantal-pill schuift mee en de prijs telt naar het nieuwe bedrag', async ({ page }) => {
  await openHome(page)
  await scrollFreely(page, '#collectie', 0)
  await page.getByRole('radio', { name: /^100 rozen/ }).click()
  await expect(page.locator('#collectie').getByText('100 rozen: € 150')).toBeAttached()
  await expect(page.locator('#collectie [aria-hidden="true"]').filter({ hasText: '€ 150' })).toBeVisible()
})

test('TikTok: niets naar TikTok vóór de klik, daarna de speler, en maar één tegelijk', async ({ page }) => {
  const tiktokRequests: string[] = []
  page.on('request', (r) => r.url().includes('tiktok.com') && tiktokRequests.push(r.url()))
  await page.route('**://www.tiktok.com/**', (r) => r.fulfill({ contentType: 'text/html', body: '<html><body>speler</body></html>' }))

  await openHome(page)
  await page.locator('#volg-ons').scrollIntoViewIfNeeded()
  await page.waitForTimeout(1200)
  // Privacy: pas bij afspelen laden we iets van TikTok
  expect(tiktokRequests, 'geen verzoeken naar TikTok bij het laden').toEqual([])
  await expect(page.locator('iframe')).toHaveCount(0)

  await page.getByRole('button', { name: /Speel video af: Your wife just gave birth/ }).click()
  const first = page.locator('iframe[title^="Your wife just gave birth"]')
  await expect(first).toHaveAttribute('src', /tiktok\.com\/player\/v1\/7676775184619113750\?.*autoplay=1.*muted=1/)
  expect(tiktokRequests.length).toBeGreaterThan(0)

  // Tweede video: de eerste valt terug op zijn poster
  await page.getByRole('button', { name: /Speel video af: Almost forgot/ }).click()
  await expect(page.locator('iframe')).toHaveCount(1)
  await expect(page.locator('iframe[src*="7575389451866672417"]')).toBeAttached()
  await expect(page.getByRole('button', { name: /Speel video af: Your wife/ })).toBeVisible()

  // Derde video
  await page.getByRole('button', { name: /Speel video af: 150 stems/ }).click()
  await expect(page.locator('iframe')).toHaveCount(1)
  await expect(page.locator('iframe[src*="7706511815609421089"]')).toBeAttached()
})

test('TikTok-covers zijn lokale beelden (geen verzoek naar TikTok) en de speelknop blijft zichtbaar', async ({ page }) => {
  const external: string[] = []
  page.on('request', (r) => { const u = new URL(r.url()); if (u.hostname !== 'localhost') external.push(r.url()) })
  await openHome(page)
  await page.locator('#volg-ons').scrollIntoViewIfNeeded()
  await page.waitForTimeout(1200)
  const covers = await page.locator('#volg-ons img').evaluateAll((els) => els.map((e) => e.getAttribute('src') ?? ''))
  expect(covers).toHaveLength(3)
  expect(covers.every((c) => c.includes('/assets/social/photos/tiktok-'))).toBe(true)
  expect(external).toEqual([])
  await expect(page.getByRole('button', { name: /Speel video af/ })).toHaveCount(3)
})
