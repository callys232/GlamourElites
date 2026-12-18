import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../component/Navbar'
import Footer from '../component/Footer'
import FloatingActions from '../component/FloatingActions'

const noLayout = ['/signin', '/signup', '/admin']

/** Scrolls to the top on page change, or to the element named by the #hash (e.g. /#pricing, /services#makeup). */
function useScrollOnNavigate() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    const id = decodeURIComponent(hash.slice(1))
    let tries = 0
    // Lazily loaded pages may not have rendered the target yet, so retry briefly.
    const timer = setInterval(() => {
      const el = document.getElementById(id)
      if (el || ++tries > 20) {
        clearInterval(timer)
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 50)
    return () => clearInterval(timer)
  }, [pathname, hash])
}

export default function Layout() {
  const { pathname } = useLocation()
  const hide = noLayout.some(p => pathname.startsWith(p))
  useScrollOnNavigate()

  return (
    <div className={`min-h-screen bg-[#0c0000] text-white overflow-x-clip flex flex-col ${!hide && !pathname.startsWith('/book') ? 'pb-[76px] md:pb-0' : ''}`}>
      {!hide && <Navbar />}
      <main className={`flex-1 w-full ${!hide ? 'pt-[60px]' : ''}`}>
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <Outlet />
        </Suspense>
      </main>
      {!hide && <Footer />}
      {!hide && <FloatingActions />}
    </div>
  )
}
