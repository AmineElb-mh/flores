import { CollectionSection } from '@/components/home/CollectionSection'
import { CounterSection } from '@/components/home/CounterSection'
import { FlowerbarSection } from '@/components/home/FlowerbarSection'
import { Hero } from '@/components/home/Hero'
import { MomentsSection } from '@/components/home/MomentsSection'
import { PhotoSection } from '@/components/home/PhotoSection'
import { SocialSection } from '@/components/home/SocialSection'
import { SectionDots } from '@/components/layout/SectionDots'
import { Seo } from '@/components/Seo'
import { useSnapPage } from '@/hooks/useSnapPage'

/** Elke sectie vult precies één scherm (dvh), met mandatory scroll-snap en sectie-navigatie. */
export default function HomePage() {
  useSnapPage()
  return (
    <>
      <Seo path="/" />
      <SectionDots />
      <Hero />
      <CollectionSection />
      <CounterSection />
      <MomentsSection />
      <SocialSection />
      <PhotoSection />
      <FlowerbarSection />
    </>
  )
}
