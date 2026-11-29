import { AboutSection } from '@/components/home/AboutSection'
import { CollectionSection } from '@/components/home/CollectionSection'
import { Hero } from '@/components/home/Hero'
import { MomentsSection } from '@/components/home/MomentsSection'
import { SocialSection } from '@/components/home/SocialSection'
import { Seo } from '@/components/Seo'

export default function HomePage() {
  return (
    <>
      <Seo path="/" />
      <Hero />
      <CollectionSection />
      <MomentsSection />
      <SocialSection />
      <AboutSection />
    </>
  )
}
