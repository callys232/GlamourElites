import { Link } from 'react-router-dom'
import { useLanguage } from '../lib/languageContext'

export default function NotFoundPage() {
  const { t } = useLanguage()

  return (
    <section className="min-h-[80vh] bg-[#0c0000] text-white flex items-center justify-center relative overflow-hidden px-5">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#4c1d95,transparent_65%)] opacity-30" />

      <div className="relative text-center max-w-md">
        <p className="text-xs tracking-[0.4em] uppercase text-[#d4af37] mb-3">404</p>
        <h1 className="text-4xl md:text-5xl font-extrabold font-serif mb-4">
          {t.notFound.title}
        </h1>
        <p className="text-sm text-gray-400 mb-8">
          {t.notFound.text}
        </p>
        <Link
          to="/"
          className="inline-block px-7 py-3 rounded-xl font-bold text-sm
            btn-primary text-black
            hover:-translate-y-0.5 active:scale-95 transition-all duration-200 btn-glow"
        >
          {t.notFound.back}
        </Link>
      </div>
    </section>
  )
}
