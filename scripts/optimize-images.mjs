#!/usr/bin/env node
/**
 * Zet de originele foto's uit `assets-src/` om naar responsive AVIF + WebP in
 * `public/assets/`, en schrijft afmetingen + dominante kleur naar
 * `src/data/assets.generated.json` (gebruikt door src/data/assets.ts).
 *
 *   npm run images          → alleen ontbrekende varianten aanmaken
 *   npm run images -- --force
 *
 * Nieuwe foto? Zet hem in assets-src/social/photos/ (of brand/) en draai het script.
 * Foto per aantal rozen: assets-src/collectie/rozen-10.jpg, rozen-20, -30, -40, -50, -100, -150
 * (staand, bij voorkeur 3:4).
 */
import { mkdir, readdir, readFile, writeFile, access } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve(import.meta.dirname, '..')
const SRC = path.join(ROOT, 'assets-src')
const OUT = path.join(ROOT, 'public/assets')
const MANIFEST = path.join(ROOT, 'src/data/assets.generated.json')
const FOLDERS = ['brand', 'social/photos', 'collectie']
const WIDTHS = [480, 768, 1080, 1600]
const FORMATS = {
  avif: (img) => img.avif({ quality: 52, effort: 6 }),
  webp: (img) => img.webp({ quality: 72, effort: 5 }),
}
const force = process.argv.includes('--force')

/**
 * Privacy-bewerkingen per bestand (coördinaten in originele pixels).
 * boeket-namen-datum: nummerplaat van de geparkeerde auto rechts vervagen.
 */
const REDACT = {
  'boeket-namen-datum': [{ left: 2640, top: 1960, width: 330, height: 140 }],
  // TikTok-covers (940×1444): nummerplaat van de witte auto, en de (onleesbare) plaat van de auto links
  'tiktok-aanzoek': [{ left: 400, top: 420, width: 85, height: 38 }],
  'tiktok-150': [{ left: 52, top: 660, width: 60, height: 24 }],
}

const exists = (p) => access(p).then(() => true, () => false)

async function redact(buffer, regions) {
  const base = sharp(buffer).rotate()
  const composites = await Promise.all(
    regions.map(async (r) => ({
      input: await sharp(buffer).rotate().extract(r).blur(28).toBuffer(),
      left: r.left,
      top: r.top,
    })),
  )
  return base.composite(composites).toBuffer()
}

async function processFile(folder, file) {
  const name = path.parse(file).name
  let buffer = await readFile(path.join(SRC, folder, file))
  if (REDACT[name]) buffer = await redact(buffer, REDACT[name])

  const img = sharp(buffer).rotate()
  const { width, height } = await img.metadata()
  const { dominant } = await img.stats()
  const widths = [...new Set(WIDTHS.filter((w) => w < width).concat(Math.min(width, WIDTHS.at(-1))))]

  const outDir = path.join(OUT, folder)
  await mkdir(outDir, { recursive: true })
  for (const w of widths) {
    for (const [fmt, encode] of Object.entries(FORMATS)) {
      const target = path.join(outDir, `${name}-${w}.${fmt}`)
      if (!force && (await exists(target))) continue
      await encode(sharp(buffer).rotate().resize({ width: w, withoutEnlargement: true })).toFile(target)
    }
  }
  const hex = '#' + [dominant.r, dominant.g, dominant.b].map((c) => c.toString(16).padStart(2, '0')).join('')
  console.log(`✓ ${folder}/${name}  ${width}×${height}  [${widths.join(', ')}]`)
  return [name, { path: `/assets/${folder}/${name}`, width, height, widths, color: hex }]
}

const entries = []
for (const folder of FOLDERS) {
  const dir = path.join(SRC, folder)
  if (!(await exists(dir))) continue
  for (const file of (await readdir(dir)).sort()) {
    if (/\.(png|jpe?g|webp|heic|tiff?)$/i.test(file)) entries.push(await processFile(folder, file))
  }
}
await writeFile(MANIFEST, JSON.stringify(Object.fromEntries(entries), null, 2) + '\n')
console.log(`\n${entries.length} beelden → ${path.relative(ROOT, MANIFEST)}`)
