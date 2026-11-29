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

  // 03. Afwerking — parels en basket bestaan niet meer
  await expect(page.getByRole('radio', { name: /parels/i })).toHaveCount(0)
  await expect(page.getByRole('radio', { name: /basket/i })).toHaveCount(0)
  await page.getByRole('radio', { name: 'Folie zwart' }).click()
  await next(page)

  // 04. Personalisatie — bloemenletter, naam + datum (sluier) en lint met kleuren
  await page.getByRole('button', { name: 'Bloemenletter' }).click()
  await page.getByLabel('Welke letter?').fill('s')
  await page.getByRole('button', { name: 'Naam + datum' }).click()
  await page.getByLabel('Namen').fill('Jakub & Narjiss')
  await page.getByLabel('Datum').fill('28.11.2026')
  await page.getByRole('button', { name: 'Tekst op lint' }).click()
  await page.getByLabel(/Tekst op het lint/).fill('Voor altijd ja, Sofie')
  await expect(page.getByText('21/40')).toBeVisible()
  await page.getByRole('radio', { name: 'Lint zwart' }).click()
  await page.getByRole('radio', { name: 'Tekst wit' }).click()
  await expect(page.getByRole('radio', { name: /Tekst zwart/ })).toBeDisabled() // onleesbaar op een zwart lint
  await next(page)

  // 05. Extra's
  await page.getByRole('button', { name: 'Eén Ballon hart meer' }).click()
  await next(page)

  // 06. Levering — standaard afhalen: nog geen bezorgkosten in het overzicht
  await expect(page.getByRole('radio', { name: 'Afhalen in de winkel' })).toBeChecked()
  await page.getByRole('button', { name: 'In winkelwagen.' }).last().click()
  await expect(page.getByText('Kies een datum.')).toBeVisible()

  // Nu kiest de klant bezorgen: pas dan komt € 10 erbij
  await page.getByRole('radio', { name: /^Bezorgen/ }).click()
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
  await expect(page.getByText('€ 99', { exact: true }).filter({ visible: true }).first()).toBeVisible()

  await page.getByRole('button', { name: 'In winkelwagen.' }).last().click()
  await expect(page.getByText('In je wagen. Wat een boeket.')).toBeVisible()
  await expect(page.getByRole('link', { name: /Winkelwagen, 1 item/ })).toBeVisible()

  // Configurator start opnieuw
  await expect(page.getByRole('radio', { name: /^30 rozen/ })).toBeChecked()
})

test('bloemenletter kan pas vanaf 50 rozen', async ({ page }) => {
  await page.goto('/configurator?rozen=40')
  for (let i = 0; i < 3; i++) await next(page)
  await expect(page.getByRole('button', { name: 'Bloemenletter' })).toBeDisabled()
  await expect(page.getByText('Een bloemenletter kan vanaf 50 rozen.')).toBeVisible()
})

test('last minute kan na 14:00 niet meer', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-01T14:30:00+01:00'))
  await page.goto('/configurator')
  for (let i = 0; i < 5; i++) await next(page)
  await expect(page.getByRole('radio', { name: /Last minute kan vandaag tot 14:00/ })).toBeDisabled()
})

test('het prijsoverzicht start met de afhaalprijs en voegt bezorging pas toe als de klant bezorgen kiest', async ({ page }) => {
  await page.goto('/configurator')
  const total = () => page.getByTestId('total').filter({ visible: true }).first()
  await expect(total()).toHaveText('€ 50')
  for (let i = 0; i < 5; i++) await next(page)
  await page.getByRole('radio', { name: /^Bezorgen/ }).click()
  await expect(total()).toHaveText('€ 60')
  await page.getByRole('radio', { name: 'Afhalen in de winkel' }).click()
  await expect(total()).toHaveText('€ 50')
})

/** Regressie: de stappenbalk was afgesneden (stap 06 half zichtbaar) en toonde geen titels. */
for (const width of [390, 768, 1024, 1280, 1366, 1440, 1920]) {
  test(`stappenbalk past volledig op ${width}px, zonder scroll of afgesneden stappen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/configurator')
    for (let step = 0; step < 6; step++) {
      const info = await page.getByRole('navigation', { name: 'Stappen' }).evaluate((nav) => {
        const ol = nav.querySelector('ol')!
        const o = ol.getBoundingClientRect()
        const items = [...ol.querySelectorAll('button')].map((b) => b.getBoundingClientRect())
        return {
          scroll: ol.scrollWidth - ol.clientWidth,
          clipped: items.filter((r) => r.left < o.left - 1 || r.right > o.right + 1).length,
          visibleTitles: [...ol.querySelectorAll('button span:last-child')].filter((e) => (e as HTMLElement).offsetParent !== null).length,
          count: items.length,
        }
      })
      expect(info.scroll, `scroll bij stap ${step + 1}`).toBeLessThanOrEqual(1)
      expect(info.clipped, `afgesneden bij stap ${step + 1}`).toBe(0)
      expect(info.count).toBe(6)
      // Op brede schermen staan alle titels er; op smalle alleen de actieve
      expect(info.visibleTitles).toBe(width >= 1340 ? 6 : 1)
      if (step < 5) await next(page)
    }
  })
}

test('bewaart de configuratie na een refresh', async ({ page }) => {
  await page.goto('/configurator?rozen=100')
  await next(page)
  await page.getByRole('button', { name: /Roze/ }).click()
  await page.reload()
  await expect(page.getByRole('radio', { name: /^100 rozen/ })).toBeChecked()
  await next(page)
  await expect(page.getByRole('button', { name: /Roze/ })).toHaveAttribute('aria-pressed', 'true')
})
