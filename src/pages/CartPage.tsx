import { Link } from 'react-router'
import { PageIntro } from '@/components/layout/PageIntro'
import { Seo } from '@/components/Seo'
import { buttonVariants } from '@/components/ui/button'

/** Fase 6: winkelwagen + checkout. */
export default function CartPage() {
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
