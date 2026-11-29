import { Link } from 'react-router'
import { Logo } from '@/components/brand/Logo'
import { InstagramIcon, TikTokIcon } from '@/components/brand/SocialIcons'
import { legalNav } from '@/config/navigation'
import { site, whatsappUrl } from '@/config/site'

const YEAR = new Date().getFullYear()
const ext = { target: '_blank', rel: 'noopener noreferrer' } as const

export function SiteFooter() {
  return (
    <footer className="snap-end bg-ink text-cream">
      <div className="px-page mx-auto flex max-w-page flex-col gap-12 py-14 md:flex-row md:items-end md:justify-between md:py-[70px]">
        <div>
          <Logo variant="wordmark" className="text-5xl md:text-[64px]" dotClassName="text-blush-400" />
          <p className="mt-1 font-script text-[2rem] leading-tight text-blush-400">Levering &amp; last minute mogelijk</p>
        </div>

        <address className="flex flex-col gap-1 text-[15px] leading-[1.9] font-light not-italic md:items-end md:text-right">
          <span>
            {site.address.street}, {site.address.postalCode} {site.address.city}
          </span>
          <span>
            Afhalen: {site.pickupHours.days.toLowerCase()} {site.pickupHours.open}–{site.pickupHours.close}
          </span>
          <a href={whatsappUrl()} {...ext} className="hover:underline">
            WhatsApp {site.contact.whatsappDisplay}
          </a>
          <a href={`mailto:${site.contact.email}`} className="hover:underline">
            {site.contact.email}
          </a>
          <span className="mt-3 flex gap-5">
            <a href={site.socials.instagram.url} {...ext} className="flex items-center gap-2 hover:underline">
              <InstagramIcon size={18} />
              <span>
                <span className="sr-only">Instagram </span>
                {site.socials.instagram.handle}
              </span>
            </a>
            <a href={site.socials.tiktok.url} {...ext} className="flex items-center gap-2 hover:underline">
              <TikTokIcon size={18} />
              <span>
                <span className="sr-only">TikTok </span>
                {site.socials.tiktok.handle}
              </span>
            </a>
          </span>
        </address>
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
