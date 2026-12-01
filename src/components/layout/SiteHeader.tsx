import { ShoppingBag } from 'lucide-react'
import { useAnimate } from 'motion/react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { mainNav } from '@/config/navigation'
import { useCartCount } from '@/lib/cart'
import { MobileNav } from './MobileNav'

const navLink = 'text-nav tracking-nav underline-offset-[6px] decoration-1 hover:underline decoration-rose-700'

/**
 * Rustige header: woordmerk "FLORES." links (hoofdletters, vet, zoals het logo); rechts de navigatie en het wagentje (mobiel: wagentje en menu).
 */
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
      <nav aria-label="Hoofdnavigatie" className="px-page mx-auto flex h-[var(--header-h)] max-w-page items-center justify-between">
        <Link
          to="/"
          aria-label="FLORES. — naar de homepage"
          className="font-display text-[1.125rem] font-bold leading-none tracking-[0.02em] md:text-[1.375rem]"
        >
          FLORES.
        </Link>

        <div className="flex items-center gap-1 md:gap-8">
          <ul className="hidden gap-8 md:flex">
            {mainNav.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className={navLink}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            ref={scope}
            to="/winkelwagen"
            className={`${navLink} flex min-h-11 items-center gap-2 px-2`}
            aria-label={`Winkelwagen, ${count} ${count === 1 ? 'item' : 'items'}`}
          >
            <ShoppingBag className="size-6" aria-hidden="true" />
            {count > 0 && (
              <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] text-white">{count}</span>
            )}
          </Link>
          <MobileNav />
        </div>
      </nav>
    </header>
  )
}
