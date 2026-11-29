#!/usr/bin/env node
/**
 * Controleert dat elke sectie op één scherm past (dvh) op meerdere schermformaten.
 *   npm run build && npx vite preview --port 4173 &   →   npm run fit
 * Meldt per scherm: secties waarvan de inhoud hoger is dan de sectie zelf, of die breder zijn dan het scherm.
 */
import { chromium, devices } from '@playwright/test'

const base = process.env.BASE_URL ?? 'http://localhost:4173'
const screens = [
  ['1920×1080', { viewport: { width: 1920, height: 1080 } }],
  ['1440×900', { viewport: { width: 1440, height: 900 } }],
  ['1366×768', { viewport: { width: 1366, height: 768 } }],
  ['1280×680', { viewport: { width: 1280, height: 680 } }],
  ['390×844 (iPhone)', { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } }],
  ['375×667 (kleine iPhone)', { ...devices['Pixel 7'], viewport: { width: 375, height: 667 } }],
]
const home = ['#collectie', '#teller', '#momenten', '#volg-ons', 'section[aria-label="Foto\'s van FLORES."]', '#flowerbar']

const browser = await chromium.launch({ channel: 'chrome' })
let problems = 0
for (const [name, opts] of screens) {
  const ctx = await browser.newContext({ ...opts })
  const page = await ctx.newPage()
  await page.goto(base + '/', { waitUntil: 'networkidle' })
  const vh = opts.viewport.height
  const report = []
  const measure = (sel) =>
    page.evaluate((sel) => {
      const el = document.querySelector(sel)
      if (!el) return null
      const r = el.getBoundingClientRect()
      // Werkelijke inhoud: onderkant van het laagste kind t.o.v. de sectie
      const kids = [...el.querySelectorAll('*')].filter((k) => k.getBoundingClientRect().height > 0 && !k.closest('.pointer-events-none') && !k.closest('[aria-hidden="true"]:not(svg)'))
      const bottom = Math.max(...kids.map((k) => k.getBoundingClientRect().bottom))
      const top = Math.min(...kids.map((k) => k.getBoundingClientRect().top))
      return { h: Math.round(r.height), contentH: Math.round(bottom - top), over: Math.round(el.scrollHeight - el.clientHeight), w: Math.round(el.scrollWidth - el.clientWidth) }
    }, sel)

  const heroH = await page.evaluate(() => Math.round(document.querySelector('header').getBoundingClientRect().height + document.querySelector('section[aria-labelledby="hero-title"]').getBoundingClientRect().height))
  report.push(['hero+header', heroH, vh, heroH === vh || Math.abs(heroH - vh) <= 1 || heroH > vh ? (heroH > vh ? 'te hoog' : 'ok') : 'ok'])
  for (const sel of home) {
    // Zoals een bezoeker: scroll naar de sectie en wacht tot de onthulanimaties klaar zijn
    await page.evaluate((sel) => document.querySelector(sel)?.scrollIntoView({ block: 'start', behavior: 'instant' }), sel)
    await page.waitForTimeout(1500)
    const m = await measure(sel)
    if (!m) { report.push([sel, 'ontbreekt']); continue }
    const bad = m.over > 2 || m.w > 2 || m.contentH > Math.max(m.h, vh) + 2
    report.push([sel.replace(/\[aria-label=.*/, 'fotos'), `sectie ${m.h}px`, `inhoud ${m.contentH}px`, `overloop ${m.over}px`, bad ? '✘' : 'ok'])
    if (bad) problems++
  }
  // Configurator
  await page.goto(base + '/configurator', { waitUntil: 'networkidle' })
  const docOver = await page.evaluate(() => ({ docH: document.documentElement.scrollHeight, x: document.documentElement.scrollWidth - innerWidth }))
  const frame = await page.evaluate(() => {
    const f = document.querySelector('main > div')
    const r = f.getBoundingClientRect()
    return { top: Math.round(r.top), h: Math.round(r.height), bottom: Math.round(r.bottom) }
  })
  const cfgBad = frame.bottom > vh + 1 || docOver.x > 1
  report.push(['configurator', `kader onderkant ${frame.bottom}px`, `scherm ${vh}px`, `x-overloop ${docOver.x}px`, cfgBad ? '✘' : 'ok'])
  if (cfgBad) problems++
  console.log(`\n${name}`)
  for (const r of report) console.log('  ' + r.join('  '))
  await ctx.close()
}
await browser.close()
console.log(problems ? `\n${problems} probleem/problemen` : '\nAlles past op één scherm.')
process.exit(problems ? 1 : 0)
