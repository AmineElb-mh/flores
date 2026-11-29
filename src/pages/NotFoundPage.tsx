import { Link } from 'react-router'
import { PageIntro } from '@/components/layout/PageIntro'
import { Seo } from '@/components/Seo'
import { buttonVariants } from '@/components/ui/button'

export default function NotFoundPage() {
  return (
    <>
      <Seo title="Niet gevonden" />
      <meta name="robots" content="noindex" />
      <PageIntro number="404." title="Deze roos is al geplukt">
        <p>De pagina die je zoekt bestaat niet (meer).</p>
        <Link to="/" className={buttonVariants({ className: 'mt-8' })}>
          Terug naar de homepage.
        </Link>
      </PageIntro>
    </>
  )
}
