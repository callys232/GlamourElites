import { motion } from 'framer-motion'
import { mockAffiliateProducts, mockFashionServices } from '../mocks/mockFashion'
import AffiliateCard from '../component/affiliateCard'
import { useSearchParams } from 'react-router-dom'
import { bookableName, useLanguage } from '../lib/languageContext'

export default function ShopPage() {
  const { t } = useLanguage()
  // The filter lives in the URL so links like /shop?service=makeup work from any page, including this one.
  const [params, setParams] = useSearchParams()
  const filter = params.get('service') ?? 'all'
  const setFilter = (id: string) => setParams(id === 'all' ? {} : { service: id }, { replace: true })

  const categories = [
    { id: 'all', name: t.shop.all },
    ...mockFashionServices.map(s => ({ id: s.id, name: bookableName(t, s.id) })),
  ]

  const products = filter === 'all'
    ? mockAffiliateProducts
    : mockAffiliateProducts.filter(p => p.serviceId === filter)

  return (
    <section className="min-h-screen bg-[#0c0000] text-white py-16 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#4c1d95,transparent_65%)] opacity-25" />

      <div className="relative max-w-7xl mx-auto px-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <p className="eyebrow mb-2">{t.shop.eyebrow}</p>
          <h1 className="text-3xl md:text-5xl font-extrabold font-serif">{t.shop.title}</h1>
          <p className="text-gray-400 mt-3 text-sm max-w-sm mx-auto">
            {t.shop.subtitle}
          </p>
        </motion.div>

        {/* Filter tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-8 scrollbar-hide">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setFilter(cat.id)}
              className={`shrink-0 min-h-11 px-4 rounded-xl text-sm font-medium transition-all duration-200 active:scale-95
                ${filter === cat.id
                  ? 'bg-gradient-to-r from-purple-600 to-[#d4af37] text-black font-semibold shadow-md'
                  : 'bg-white/8 text-white/70 hover:bg-white/14 hover:text-white border border-white/8 hover:border-white/18'
                }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {products.length === 0 ? (
          <div className="text-center py-14 md:py-20 text-gray-400">
            <p className="text-4xl mb-3">🛍️</p>
            <p>{t.shop.empty}</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07, duration: 0.35 }}
              >
                <AffiliateCard product={p} />
              </motion.div>
            ))}
          </div>
        )}

        {/* Disclaimer */}
        <p className="text-center text-xs text-gray-400 mt-10 max-w-sm mx-auto">
          {t.shop.disclaimer}
        </p>
      </div>
    </section>
  )
}
