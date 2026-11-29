import { ShoppingBag } from 'lucide-react'
import { useAnimate } from 'motion/react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { Logo } from '@/components/brand/Logo'
import { mainNav } from '@/config/navigation'
import { useCartCount } from '@/lib/cart'
import { MobileNav } from './MobileNav'

const navLink =
  'text-nav tracking-nav underline-offset-[6px] decoration-1 hover:underline decoration-rose-700'

export function SiteHeader() {
  const count = useCartCount()
  // Micro-interactie: het wagentje maakt een kleine sprong als er een boeket bijkomt
  const [scope, animate] = useAnimate<HTMLAnchorElement>()
  const previous = useRef(count)
  useEffect(() => {
    if (count > previous.current && scope.current) void animate(scope.current, { scale: [1, 1.25, 1] }, { duration: 0.45 })
    previous.current = count
  }, [count, animate, scope])

  return (
    <header className="sticky top-0 z-40 bg-cream/90 backdrop-blur-md">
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
            ref={scope}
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
