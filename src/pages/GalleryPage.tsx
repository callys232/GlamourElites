import MosaicGallery from '../component/gallery/gallery'
import GalleryHero from '../component/gallery/galleryHero'
import CTASection from '../component/CTASection'
import { useLanguage } from '../lib/languageContext'

export default function GalleryPage() {
  const { t } = useLanguage()
  return (
    <>
      <div className="bg-[#0c0000] text-white pt-10 pb-4 text-center">
        <p className="eyebrow mb-2">{t.galleryPage.eyebrow}</p>
        <h1 className="text-3xl md:text-5xl font-extrabold font-serif px-4">{t.galleryPage.title}</h1>
      </div>
      <GalleryHero />
      <MosaicGallery />
      <CTASection />
    </>
  )
}
