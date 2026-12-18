import Hero from '../component/Hero'
import ServicesSection from '../component/services'
import Pricing from '../component/Pricing'
import HowItWorks from '../component/HowItWorks'
import GalleryPreview from '../component/GalleryPreview'
import Testimonials from '../component/Testimonials'
import AboutSection from '../component/AboutSection'
import FAQ from '../component/FAQ'
import LocationHours from '../component/LocationHours'
import CTASection from '../component/CTASection'

/**
 * Ordered by what a visitor needs to decide: what we do → what it costs → how booking works
 * → proof (work, reviews) → who we are → answers → where/when → book.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <ServicesSection />
      <Pricing />
      <HowItWorks />
      <GalleryPreview />
      <Testimonials />
      <AboutSection />
      <FAQ />
      <LocationHours />
      <CTASection />
    </>
  )
}
