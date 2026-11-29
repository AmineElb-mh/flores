import type { ReactNode } from 'react'
import { Dot } from '@/components/brand/Dot'

/** Paginatitel in de stijl van het design: genummerd label + grote Bodoni-kop met punt. */
export function PageIntro({ number, title, children }: { number?: string; title: ReactNode; children?: ReactNode }) {
  return (
    <header className="px-page mx-auto max-w-page pt-10 pb-12 md:pt-16">
      {number && <span className="font-display text-xl text-rose-700">{number}</span>}
      <h1 className="mt-2 font-display text-display-md font-normal">
        {title}
        <Dot />
      </h1>
      {children && <div className="mt-6 max-w-xl text-lead font-light">{children}</div>}
    </header>
  )
}
