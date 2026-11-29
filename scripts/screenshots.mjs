#!/usr/bin/env node
/**
 * Visuele controle: full-page screenshots op 390px en 1440px via de lokale Chrome.
 *   npm run build && npx vite preview --port 4173 &   →   npm run snap [-- /pad]
 * Resultaat: screenshots/<pad>-m.png en -d.png (niet in git). Meldt horizontale overflow en consolefouten.
 */
import { mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const path = process.argv[2] ?? '/'
const base = process.env.BASE_URL ?? 'http://localhost:4173'
const slug = path === '/' ? 'home' : path.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')
await mkdir('screenshots', { recursive: true })

const browser = await chromium.launch({ channel: 'chrome' })
for (const [w, h, tag] of [[390, 844, 'm'], [1440, 900, 'd']]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } })
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('requestfailed', (r) => errors.push(`FAILED ${r.url()}`))
  await page.goto(base + path, { waitUntil: 'networkidle' })
  for (let y = 0; y < 10000; y += 600) {
    await page.mouse.wheel(0, 600)
    await page.waitForTimeout(80)
  }
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => scrollTo(0, 0))
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  await page.screenshot({ path: `screenshots/${slug}-${tag}.png`, fullPage: true })
  console.log(`${tag} ${w}px  overflow: ${overflow}px  fouten: ${errors.length ? errors.join(' | ') : 'geen'}`)
}
await browser.close()
