import { PageIntro } from '@/components/layout/PageIntro'
import { Seo } from '@/components/Seo'

/** Fase 4: configurator. */
export default function ConfiguratorPage() {
  return (
    <>
      <Seo title="Stel jouw boeket samen" path="/configurator" />
      <PageIntro title="Jouw boeket">Kies het aantal rozen, de kleur, de afwerking en jouw woorden.</PageIntro>
    </>
  )
}
