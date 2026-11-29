import { PageIntro } from '@/components/layout/PageIntro'
import { Seo } from '@/components/Seo'

/** Inhoud volgt in fase 8 (afhankelijk van de definitieve verwerkers: Mollie, Supabase, Resend, Vercel). */
export default function PrivacyPage() {
  return (
    <>
      <Seo title="Privacy" path="/privacy" />
      <PageIntro title="Privacy">Deze pagina wordt aangevuld vóór de lancering.</PageIntro>
    </>
  )
}
