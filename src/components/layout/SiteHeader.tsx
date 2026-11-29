import { ShoppingBag } from 'lucide-react'
import { Link } from 'react-router'
import { Logo } from '@/components/brand/Logo'
import { mainNav } from '@/config/navigation'
import { useCartCount } from '@/lib/cart'
import { MobileNav } from './MobileNav'

const navLink =
  'text-nav tracking-nav underline-offset-[6px] decoration-1 hover:underline decoration-rose-700'

export function SiteHeader() {
  const count = useCartCount()

  return (
    <header className="relative z-20">
      <nav
        aria-label="Hoofdnavigatie"
        className="px-page mx-auto grid h-[var(--header-h)] max-w-page grid-cols-[1fr_auto_1fr] items-center"
      >
        {/* Links: menu (mobiel) of navigatie (desktop) */}
        <div className="flex items-center">
          <MobileNav />
          <ul className="hidden gap-8 md:flex">
            {mainNav.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className={navLink}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <Link to="/" aria-label="FLORES. — naar de homepage" className="rounded-full">
          <Logo />
        </Link>

        {/* Rechts: winkelwagen */}
        <div className="flex justify-end">
          <Link
            to="/winkelwagen"
            className={`${navLink} flex items-center gap-2`}
            aria-label={`Winkelwagen, ${count} ${count === 1 ? 'item' : 'items'}`}
          >
            <ShoppingBag className="size-6 md:hidden" aria-hidden="true" />
            <span className="hidden md:inline">Wagen ({count})</span>
            {count > 0 && (
              <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] text-white md:hidden">
                {count}
              </span>
            )}
          </Link>
        </div>
      </nav>
    </header>
  )
}
