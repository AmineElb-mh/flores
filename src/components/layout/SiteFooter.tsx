import { motion } from 'motion/react'
import { Link } from 'react-router'
import { InstagramIcon, TikTokIcon } from '@/components/brand/SocialIcons'
import { reveal } from '@/components/motion/reveal'
import { legalNav } from '@/config/navigation'
import { site, whatsappUrl } from '@/config/site'

const YEAR = new Date().getFullYear()
const ext = { target: '_blank', rel: 'noopener noreferrer' } as const

const label = 'mb-2 text-label tracking-label uppercase text-cream/50'
const link = 'underline-offset-4 hover:underline'

/**
 * Footer: info in vier kolommen bovenaan, daaronder "FLORES." over de volledige breedte van de sectie (SVG met vaste
 * tekstlengte, dus altijd randje tot randje). Op de snap-pagina (home) vult hij precies één scherm (dvh).
 */
export function SiteFooter() {
  return (
    <footer className="flex flex-col bg-ink text-cream [html.snap-page_&]:min-h-[calc(var(--app-h)-var(--header-h))] [html.snap-page_&]:scroll-mt-[var(--header-h)] [html.snap-page_&]:snap-start lg:[html.snap-page_&]:snap-always">
      <div className="px-page mx-auto w-full max-w-page pt-10 md:pt-14">
        <motion.p {...reveal(0, 20)} className="font-script text-[clamp(1.5rem,5.5vw,2.75rem)] leading-tight text-blush-400">
          Levering &amp; last minute mogelijk
        </motion.p>

        <motion.address
          {...reveal(0.1, 24)}
          className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8 text-[15px] leading-[1.7] font-light not-italic md:mt-12 md:grid-cols-4"
        >
          <div>
            <p className={label}>Adres</p>
            <p>{site.address.street}</p>
            <p>
              {site.address.postalCode} {site.address.city}
            </p>
          </div>
          <div>
            <p className={label}>Afhalen</p>
            <p>{site.pickupHours.days}</p>
            <p>
              {site.pickupHours.open}–{site.pickupHours.close}
            </p>
          </div>
          <div className="col-span-2 md:col-span-1">
            <p className={label}>Contact</p>
            <a href={whatsappUrl()} {...ext} className={`${link} block`}>
              {site.contact.whatsappDisplay}
            </a>
            <a href={`mailto:${site.contact.email}`} className={`${link} block`}>
              {site.contact.email}
            </a>
          </div>
          <div className="col-span-2 md:col-span-1">
            <p className={label}>Volg ons</p>
            <a href={site.socials.instagram.url} {...ext} className={`${link} flex items-center gap-2`}>
              <InstagramIcon size={16} />
              <span>
                <span className="sr-only">Instagram </span>
                {site.socials.instagram.handle}
              </span>
            </a>
            <a href={site.socials.tiktok.url} {...ext} className={`${link} flex items-center gap-2`}>
              <TikTokIcon size={16} />
              <span>
                <span className="sr-only">TikTok </span>
                {site.socials.tiktok.handle}
              </span>
            </a>
          </div>
        </motion.address>
      </div>

      {/* Groot woordmerk over de volle breedte */}
      <div className="px-page mt-auto w-full pt-16 pb-3 md:pt-20">
        <motion.svg
          {...reveal(0.1, 60, 0.2)}
          viewBox="0 0 1000 194"
          role="img"
          aria-label="FLORES."
          className="block h-auto w-full overflow-visible text-white"
        >
          <text
            x="0"
            y="186"
            textLength="1000"
            lengthAdjust="spacing"
            fontSize="257"
            fill="currentColor"
            className="font-hero"
          >
            FLORES.
          </text>
        </motion.svg>
      </div>

      <div className="border-t border-white/10">
        <div className="px-page mx-auto flex max-w-page flex-wrap justify-between gap-4 py-5 text-label text-cream/70">
          <span>© {YEAR} {site.legalName}</span>
          <ul className="flex gap-6">
            {legalNav.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-cream hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
