import { mockAffiliateProducts, mockFashionServices } from '../mocks/mockFashion'
import { GALLERY_IMAGES } from './galleryImages'

export type SectionGroup = 'pages' | 'services' | 'shop'

export type SiteSection = {
  /** Stored in site_images.section. */
  key: string
  group: SectionGroup
  /** How many photos the section shows. */
  max: number
  /** Whether each photo has its own title/description (shown on the site). */
  captions: boolean
  /** What the site shows while nothing has been uploaded. */
  defaults: string[]
  /** For service/product sections: the id whose display name labels the section. */
  refId?: string
  /** Product name (products are not translated). */
  name?: string
  /** Where the section appears, for the "see more" link in WhatsApp posts. */
  path: string
}

/**
 * Every place on the site whose photos the admin can replace.
 * Uploading to a section replaces its built-in photos; deleting every upload brings them back.
 */
export const SITE_SECTIONS: SiteSection[] = [
  { key: 'hero', group: 'pages', max: 1, captions: false, defaults: ['/makeup.png'], path: '/' },
  { key: 'about', group: 'pages', max: 1, captions: false, defaults: ['/makeup.png'], path: '/#about' },
  { key: 'portfolio', group: 'pages', max: 40, captions: true, defaults: GALLERY_IMAGES, path: '/gallery' },
  ...mockFashionServices.map(s => ({
    key: `service:${s.id}`, group: 'services' as const, max: 8, captions: false, defaults: s.images, refId: s.id, path: `/services#${s.id}`,
  })),
  ...mockAffiliateProducts.map(p => ({
    key: `product:${p.id}`, group: 'shop' as const, max: 1, captions: false, defaults: [p.image], refId: p.id, name: p.name, path: '/shop',
  })),
]

export const sectionByKey = (key: string) => SITE_SECTIONS.find(s => s.key === key)
