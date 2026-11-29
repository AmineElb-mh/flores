# FLORES. — webshop

Rozenboeketten op maat, Antwerpen. React + Vite + TypeScript, Tailwind v4 + shadcn/ui, Motion, React Router.

## Starten

```bash
npm install
npm run dev        # http://localhost:5173
npm run check      # lint + typecheck + build
```

## Structuur

| Pad | Inhoud |
|---|---|
| `design/` | Claude Design-export (bron van waarheid), Dribbble-referenties, prijslijst |
| `src/index.css` | **Alle design tokens** (kleuren, fonts, typeschaal, radius, schaduwen) + shadcn-thema |
| `src/config/site.ts` | Bedrijfsgegevens, socials, afhaaluren, leverstraal |
| `src/data/assets.ts` | **Media-registry**: elke foto/video en de rol ervan op de site |
| `assets-src/` | Originele foto's en video's (niet in git) |
| `public/assets/` | Geoptimaliseerde AVIF/WebP (gegenereerd, wel in git) |

## Media

### Foto toevoegen of vervangen
1. Zet het origineel in `assets-src/social/photos/` (png/jpg/heic).
2. `npm run images` → maakt AVIF + WebP in 480/768/1080/1600 px en werkt `src/data/assets.generated.json` bij.
3. Voeg in `src/data/assets.ts` een Nederlandse alt-tekst toe (`photoMeta`) en koppel de foto aan een rol in `roles`.

Een foto op een andere plek tonen = één regel in `roles` aanpassen.

### Foto per aantal rozen (sectie "Hoeveel liefde past er" en de teller)
Zet staande foto's (bij voorkeur 3:4, minstens 1080 px breed) in `assets-src/collectie/` met deze namen:
`rozen-10.jpg`, `rozen-20.jpg`, `rozen-30.jpg`, `rozen-40.jpg`, `rozen-50.jpg`, `rozen-100.jpg`, `rozen-150.jpg`
(png/jpg/heic mag), daarna `npm run images`. Een ontbrekend aantal toont de getekende roos. Voor `100` staat tot dan
tijdelijk de foto met namen en datum. De teller toont automatisch de foto van het gekozen aantal.

### Video's voorbereiden
Doel: verticaal 720×1280, zonder geluid, ±2 MB per 15 s. (`brew install ffmpeg`)

```bash
# MP4 / H.264 (alle browsers)
ffmpeg -i in.mov -vf "scale=720:-2,fps=30" -c:v libx264 -profile:v high -crf 26 -preset slow \
  -pix_fmt yuv420p -movflags +faststart -an out.mp4
# WebM / VP9 (kleiner, Chrome/Firefox/Android)
ffmpeg -i in.mov -vf "scale=720:-2,fps=30" -c:v libvpx-vp9 -crf 34 -b:v 0 -row-mt 1 -an out.webm
# Poster (eerste beeld; daarna in assets-src/social/photos/ zetten en `npm run images`)
ffmpeg -ss 1 -i in.mov -frames:v 1 -vf "scale=720:-2" poster.jpg
```

Zet mp4/webm in `public/assets/social/videos/` en registreer ze in `videos` in `src/data/assets.ts`.
