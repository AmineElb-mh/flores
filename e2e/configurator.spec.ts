import { expect, test, type Page } from '@playwright/test'

/** Vaste "nu": dinsdag 1 december 2026, 09:00 in Brussel. */
const NOW = new Date('2026-12-01T09:00:00+01:00')

const next = (page: Page) => page.getByRole('button', { name: 'Volgende.' }).click()

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(NOW)
})

test('stelt een boeket samen en legt het in de winkelwagen', async ({ page }) => {
  await page.goto('/configurator?rozen=50')

  // 01. Aantal — voorgekozen via de collectie
  await expect(page.getByRole('radio', { name: /^50 rozen/ })).toBeChecked()
  await next(page)

  // 02. Kleur — maximaal 2
  await page.getByRole('button', { name: /Wit/ }).click()
  await expect(page.getByRole('button', { name: /Rood/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: /Wit/ })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: /Roze/ }).click() // vervangt de tweede kleur
  await expect(page.getByRole('button', { name: /Wit/ })).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('button', { name: /Wit/ }).click()
  await next(page)

  // 03. Afwerking
  await page.getByRole('radio', { name: 'Folie zwart' }).click()
  await next(page)

  // 04. Personalisatie — letter + lint met live preview
  await page.getByRole('button', { name: 'Letter in rozen' }).click()
  await page.getByLabel('Welke letter?').fill('s')
  await page.getByRole('button', { name: 'Tekst op lint' }).click()
  await page.getByLabel(/Tekst op het lint/).fill('Voor altijd ja, Sofie')
  await expect(page.getByText('21/40')).toBeVisible()
  await next(page)

  // 05. Extra's
  await page.getByRole('button', { name: 'Eén Ballon hart meer' }).click()
  await next(page)

  // 06. Levering — eerst proberen zonder gegevens: fouten
  await page.getByRole('button', { name: 'In winkelwagen.' }).last().click()
  await expect(page.getByText('Kies een datum.')).toBeVisible()

  await page.getByRole('button', { name: /\b2 december 2026/ }).click()
  await page.getByRole('radio', { name: '12:00–15:00' }).click()
  await page.getByLabel('Naam ontvanger').fill('Sofie Peeters')
  await page.getByLabel('Straat en huisnummer').fill('Meir 1')
  await page.getByLabel('Postcode').fill('9000')
  await page.getByLabel('Gemeente').fill('Gent')
  await page.getByLabel('Gemeente').blur()
  await expect(page.getByText(/bezorgen \(nog\) niet in deze postcode/)).toBeVisible()
  await page.getByLabel('Postcode').fill('2000')
  await page.getByLabel('Gemeente').fill('Antwerpen')

  // Totaal: 50 rozen € 80 + lint € 5 + ballon hart € 4 + bezorging € 10
  await expect(page.locator('section[aria-label="Prijsoverzicht"]:visible').getByText('€ 99', { exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'In winkelwagen.' }).last().click()
  await expect(page.getByText('In je wagen. Wat een boeket.')).toBeVisible()
  await expect(page.getByRole('link', { name: /Winkelwagen, 1 item/ })).toBeVisible()

  // Configurator start opnieuw
  await expect(page.getByRole('radio', { name: /^30 rozen/ })).toBeChecked()
})

test('letter in rozen kan pas vanaf 50 rozen', async ({ page }) => {
  await page.goto('/configurator?rozen=40')
  for (let i = 0; i < 3; i++) await next(page)
  await expect(page.getByRole('button', { name: 'Letter in rozen' })).toBeDisabled()
  await expect(page.getByText('Letter in rozen kan vanaf 50 rozen.')).toBeVisible()
})

test('last minute kan na 14:00 niet meer', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-01T14:30:00+01:00'))
  await page.goto('/configurator')
  for (let i = 0; i < 5; i++) await next(page)
  await expect(page.getByRole('radio', { name: /Last minute kan vandaag tot 14:00/ })).toBeDisabled()
})

test('bewaart de configuratie na een refresh', async ({ page }) => {
  await page.goto('/configurator?rozen=100')
  await next(page)
  await page.getByRole('button', { name: /Roze/ }).click()
  await page.reload()
  await expect(page.getByRole('radio', { name: /^100 rozen/ })).toBeChecked()
  await next(page)
  await expect(page.getByRole('button', { name: /Roze/ })).toHaveAttribute('aria-pressed', 'true')
})
