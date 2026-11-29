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

test('scroll-snap staat aan: header en elke sectie snappen op hun bovenkant', async ({ page }) => {
  await openHome(page)
  await expect(page.locator('html')).toHaveClass(/snap-page/)
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType)).toBe('y mandatory')
  expect(await page.locator('header').evaluate((e) => getComputedStyle(e).scrollSnapAlign)).toBe('start')
  for (const sel of SECTIONS) {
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

test('sectie-navigatie scrollt naar de sectie en volgt de scroll', async ({ page }) => {
  await openHome(page)
  const nav = page.getByRole('navigation', { name: 'Secties' })
  await expect(nav.getByRole('button', { name: 'Start' })).toHaveAttribute('aria-current', 'true')

  await nav.getByRole('button', { name: 'Momenten' }).click()
  await expect
    .poll(() => page.locator('#momenten').evaluate((e) => Math.abs(Math.round(e.getBoundingClientRect().top))), { timeout: 5000 })
    .toBeLessThanOrEqual(2)
  await expect(nav.getByRole('button', { name: 'Momenten' })).toHaveAttribute('aria-current', 'true')

  await nav.getByRole('button', { name: 'Start' }).click()
  await expect.poll(() => page.evaluate(() => scrollY), { timeout: 5000 }).toBe(0)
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
