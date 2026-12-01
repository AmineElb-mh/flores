import { AlertCircle, MapPin, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { PageIntro } from '@/components/layout/PageIntro'
import { RoseCluster } from '@/components/roses/RoseCluster'
import { Seo } from '@/components/Seo'
import { Button, buttonVariants } from '@/components/ui/button'
import { site } from '@/config/site'
import { useNow } from '@/hooks/useNow'
import { formatEuro, sluierDate } from '@/lib/format'
import { ribbonStyle, type Bouquet } from '@/shared/bouquet'
import { RIBBON_COLORS, RIBBON_INKS } from '@/shared/catalog'
import { checkTiming, SLOTS } from '@/shared/delivery'
import { priceBouquet } from '@/shared/pricing'
import { useCartStore, type CartItem } from '@/stores/cartStore'

/** "woensdag 2 december 2026" uit "2026-12-02" (kalenderdatum, dus zonder tijdzone-verschuiving). */
const longDate = (iso: string) =>
  new Intl.DateTimeFormat('nl-BE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${iso}T12:00:00Z`),
  )

function personalisationText(b: Bouquet): string | null {
  const p = b.personalisation
  if (p.letter) return `Bloemenletter ‘${p.letter}’ van gipskruid`
  if (p.names || p.date) return `Sluier met ${[p.names, p.date && sluierDate(p.date)].filter(Boolean).join(' · ')}`
  if (p.ribbon) {
    const r = ribbonStyle(p)
    return `${RIBBON_COLORS[r.color].label} lint, ${RIBBON_INKS[r.ink].label.toLowerCase()} tekst: “${p.ribbon}”`
  }
  return null
}

function DeliverySummary({ bouquet }: { bouquet: Bouquet }) {
  const d = bouquet.delivery
  const slot = SLOTS[d.method].find((s) => s.id === d.slot)?.label
  return (
    <div className="text-nav">
      <p className="flex items-start gap-2">
        <MapPin className="mt-0.5 size-4 shrink-0 text-rose-700" aria-hidden="true" />
        <span>
          {d.method === 'afhalen' ? 'Afhalen in de winkel' : 'Bezorgen'} · {longDate(d.date)} · {slot}
          {d.method === 'afhalen' && (
            <span className="block text-ink-muted">
              {site.address.street}, {site.address.postalCode} {site.address.city}
            </span>
          )}
          {d.method === 'bezorgen' && (
            <span className="block text-ink-muted">
              {d.address.recipientName}, {d.address.street}, {d.address.postalCode} {d.address.city}
            </span>
          )}
        </span>
      </p>
    </div>
  )
}

function CartLine({ item, now, onRemove }: { item: CartItem; now: Date; onRemove: () => void }) {
  const { bouquet } = item
  const quote = priceBouquet(bouquet)
  const personal = personalisationText(bouquet)
  const timing = checkTiming(bouquet.delivery, now)
  const title = quote.lines[0].label

  return (
    <li className="rounded-card bg-white p-4 shadow-panel lg:p-6">
      <div className="flex gap-4 lg:gap-6">
        <div className="grid size-20 shrink-0 place-items-center rounded-panel bg-gypsophila lg:size-28">
          <RoseCluster count={bouquet.count} colors={bouquet.colors} gypsophila={bouquet.gypsophila} className="w-[84%]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-display text-2xl leading-tight lg:text-3xl">{title}</h2>
            <p className="font-display text-2xl whitespace-nowrap lg:text-3xl">{formatEuro(quote.total)}</p>
          </div>
          {personal && <p className="mt-1 font-script text-xl leading-snug text-rose-700">{personal}</p>}
        </div>
      </div>

      <ul className="mt-4 grid gap-0.5 border-t border-line pt-3 text-nav">
        {quote.lines.slice(1).map((l) => (
          <li key={l.id} className="flex justify-between gap-4">
            <span>
              {l.label}
              {l.qty && l.qty > 1 ? ` × ${l.qty}` : ''}
            </span>
            <span className="text-ink-muted">{l.amount === 0 ? (l.id.startsWith('levering') ? 'gratis' : 'inbegrepen') : formatEuro(l.amount)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-3 border-t border-line pt-3">
        <DeliverySummary bouquet={bouquet} />
      </div>

      {timing && (
        <p role="alert" className="mt-3 flex items-start gap-2 rounded-panel bg-destructive/10 px-3 py-2 text-nav text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            Deze levering kan niet meer: {timing.message.toLowerCase()} Verwijder dit boeket en stel het opnieuw samen met een nieuwe datum.
          </span>
        </p>
      )}

      <div className="mt-3 flex justify-end">
        <Button variant="ghost" size="sm" onClick={onRemove} aria-label={`Verwijder ${title} uit je wagen`}>
          <Trash2 aria-hidden="true" /> Verwijderen
        </Button>
      </div>
    </li>
  )
}

/**
 * Winkelwagen: alle boeketten met hun gegevens. Prijzen worden hier altijd opnieuw berekend uit het boeket
 * (nooit opgeslagen), en de server doet dat in fase 6 nogmaals. Afrekenen volgt in fase 6.
 */
export default function CartPage() {
  const items = useCartStore((s) => s.items)
  const remove = useCartStore((s) => s.remove)
  const now = useNow()

  const total = items.reduce((sum, i) => sum + priceBouquet(i.bouquet).total, 0)
  const expired = items.some((i) => checkTiming(i.bouquet.delivery, now))

  if (items.length === 0) {
    return (
      <>
        <Seo title="Winkelwagen" path="/winkelwagen" />
        <PageIntro title="Jouw wagen">
          <p>Nog leeg. Elk groot verhaal begint met één roos.</p>
          <Link to="/configurator" className={buttonVariants({ className: 'mt-8' })}>
            Stel jouw boeket samen.
          </Link>
        </PageIntro>
      </>
    )
  }

  return (
    <>
      <Seo title="Winkelwagen" path="/winkelwagen" />
      <PageIntro title="Jouw wagen" />
      <div className="px-page mx-auto grid max-w-page gap-8 pb-20 lg:grid-cols-[1fr_380px] lg:items-start lg:gap-12">
        <ul className="grid gap-4" aria-label="Boeketten in je wagen">
          {items.map((item) => (
            <CartLine
              key={item.id}
              item={item}
              now={now}
              onRemove={() => {
                remove(item.id)
                toast('Boeket verwijderd.')
              }}
            />
          ))}
          <li>
            <Link to="/configurator" className={buttonVariants({ variant: 'outline' })}>
              Nog een boeket samenstellen
            </Link>
          </li>
        </ul>

        <aside aria-label="Overzicht" className="rounded-card bg-white p-6 shadow-float lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
          <ul className="grid gap-1 text-pill">
            {items.map((i) => {
              const q = priceBouquet(i.bouquet)
              return (
                <li key={i.id} className="flex justify-between gap-4">
                  <span>{q.lines[0].label}</span>
                  <span>{formatEuro(q.total)}</span>
                </li>
              )
            })}
          </ul>
          <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
            <span className="font-display text-3xl">
              Totaal<span className="text-rose-700">.</span>
            </span>
            <span data-testid="cart-total" className="font-display text-[40px] leading-none">
              {formatEuro(total)}
            </span>
          </div>
          <Button disabled className="mt-5 w-full" aria-describedby="afrekenen-uitleg">
            Afrekenen
          </Button>
          <p id="afrekenen-uitleg" className="mt-3 text-center text-label text-ink-muted">
            {expired
              ? 'Verwijder eerst de boeketten waarvan de levering niet meer kan.'
              : 'Online betalen met Bancontact, iDEAL, creditcard en Apple Pay komt binnenkort.'}
          </p>
        </aside>
      </div>
    </>
  )
}
