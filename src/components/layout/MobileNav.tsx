import { Menu, MessageCircle } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Dot } from '@/components/brand/Dot'
import { InstagramIcon, TikTokIcon } from '@/components/brand/SocialIcons'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { mainNav, secondaryNav } from '@/config/navigation'
import { site, whatsappUrl } from '@/config/site'

export function MobileNav() {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className="-ml-2 flex size-11 items-center justify-center rounded-full md:hidden"
        aria-label="Menu openen"
      >
        <Menu className="size-6" aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="left" className="w-[88vw] max-w-sm gap-0 border-none bg-cream p-0">
        <div className="flex h-full flex-col px-7 pt-16 pb-10">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Navigatie en sociale kanalen van FLORES.</SheetDescription>

          <ul className="flex flex-col gap-5">
            {[...mainNav, ...secondaryNav].map((item, i) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline gap-3 font-display text-[2.75rem] leading-none"
                >
                  <span className="text-base text-rose-700">0{i + 1}.</span>
                  {item.label}
                  <Dot />
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-10 font-script text-script-lg text-rose-700">voor altijd ja</p>

          <div className="mt-auto flex flex-col gap-4 text-nav">
            <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3">
              <MessageCircle className="size-5" aria-hidden="true" /> WhatsApp {site.contact.whatsappDisplay}
            </a>
            <a
              href={site.socials.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3"
            >
              <InstagramIcon className="size-5" /> {site.socials.instagram.handle}
            </a>
            <a href={site.socials.tiktok.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3">
              <TikTokIcon className="size-5" /> {site.socials.tiktok.handle}
            </a>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
