import { expect, test, type Page } from '@playwright/test'

/** Vaste "nu": dinsdag 1 december 2026, 09:00 in Brussel. */
const NOW = new Date('2026-12-01T09:00:00+01:00')

const address = { recipientName: 'Sofie Peeters', street: 'Meir 1', postalCode: '2000', city: 'Antwerpen' }
const base = { count: 50, colors: ['rood', 'wit'], finish: 'gipskruid', personalisation: {}, extras: [] }

const pickup = (date: string, slot = '10-11') => ({ ...base, delivery: { method: 'afhalen', date, slot } })
const deliver = { ...base, personalisation: { ribbon: 'Voor altijd ja, Sofie', ribbonColor: 'zwart', ribbonInk: 'goud' }, delivery: { method: 'bezorgen', date: '2026-12-05', slot: '12-15', address } }

async function seed(page: Page, bouquets: object[]) {
  const items = bouquets.map((bouquet, i) => ({ id: `item-${i}`, bouquet, addedAt: NOW.toISOString() }))
  await page.addInitScript((value) => localStorage.setItem('flores-wagen', JSON.stringify({ state: { items: value }, version: 1 })), items)
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(NOW)
})

test('een lege wagen verwijst naar de configurator', async ({ page }) => {
  await page.goto('/winkelwagen')
  await expect(page.getByText('Nog leeg.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Stel jouw boeket samen.' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Winkelwagen, 0 items/ })).toBeVisible()
})

test('toont elk boeket met gegevens, prijs en levering, en het totaal klopt', async ({ page }) => {
  await seed(page, [pickup('2026-12-05'), deliver])
  await page.goto('/winkelwagen')

  const list = page.getByRole('list', { name: 'Boeketten in je wagen' })
  // Boeket 1: 50 rozen rood & wit € 80, afhalen gratis
  await expect(list.getByRole('heading', { name: '50 rozen, rood & wit' })).toHaveCount(2)
  await expect(list.getByText('Afhalen in de winkel · zaterdag 5 december 2026 · 10:00–11:00')).toBeVisible()
  // Boeket 2: lint (€ 5) en bezorging (€ 10) met adres en lintopmaak
  await expect(list.getByText('Zwart lint, goud tekst: “Voor altijd ja, Sofie”')).toBeVisible()
  await expect(list.getByText(/Bezorgen · zaterdag 5 december 2026 · 12:00–15:00/)).toBeVisible()
  await expect(list.getByText('Sofie Peeters, Meir 1, 2000 Antwerpen')).toBeVisible()
  // € 80 + (€ 80 + € 5 + € 10)
  await expect(page.getByTestId('cart-total')).toHaveText('€ 175')
  await expect(page.getByRole('link', { name: /Winkelwagen, 2 items/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Afrekenen' })).toBeDisabled() // betalen volgt in fase 6
})

test('verwijderen haalt een boeket uit de wagen en past totaal en teller aan', async ({ page }) => {
  await seed(page, [pickup('2026-12-05'), deliver])
  await page.goto('/winkelwagen')
  await page.getByRole('button', { name: /Verwijder 50 rozen, rood & wit uit je wagen/ }).first().click()
  await expect(page.getByTestId('cart-total')).toHaveText('€ 95')
  await expect(page.getByRole('link', { name: /Winkelwagen, 1 item/ })).toBeVisible()
  await page.getByRole('button', { name: /Verwijder/ }).first().click()
  await expect(page.getByText('Nog leeg.')).toBeVisible()
})

test('een verlopen leveringsmoment wordt gemeld en blokkeert afrekenen', async ({ page }) => {
  await seed(page, [pickup('2026-11-30')]) // gisteren
  await page.goto('/winkelwagen')
  await expect(page.getByRole('alert')).toContainText('Deze levering kan niet meer')
  await expect(page.getByRole('button', { name: 'Afrekenen' })).toBeDisabled()
  await expect(page.getByText('Verwijder eerst de boeketten waarvan de levering niet meer kan.')).toBeVisible()
})

test('de wagen blijft bewaard na een refresh', async ({ page }) => {
  await seed(page, [pickup('2026-12-05')])
  await page.goto('/winkelwagen')
  await page.reload()
  await expect(page.getByTestId('cart-total')).toHaveText('€ 80')
})
