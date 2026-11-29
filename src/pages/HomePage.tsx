import { CollectionSection } from '@/components/home/CollectionSection'
import { CounterSection } from '@/components/home/CounterSection'
import { FlowerbarSection } from '@/components/home/FlowerbarSection'
import { Hero } from '@/components/home/Hero'
import { MomentsSection } from '@/components/home/MomentsSection'
import { PhotoSection } from '@/components/home/PhotoSection'
import { SocialSection } from '@/components/home/SocialSection'
import { Seo } from '@/components/Seo'

/** Elke sectie vult precies één scherm (dvh), met zachte scroll-snap op desktop. */
export default function HomePage() {
  return (
    <>
      <Seo path="/" />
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
