import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { BarChart3, CalendarCheck, CalendarDays, Images, LogOut, ExternalLink, MessageSquareQuote } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useLanguage } from '../../lib/languageContext'
import AdminLogin from './AdminLogin'
import AdminBookings from './AdminBookings'
import AdminPhotos from './AdminPhotos'
import AdminCalendar from './AdminCalendar'
import AdminReviews from './AdminReviews'
import AdminStats from './AdminStats'

type Tab = 'bookings' | 'calendar' | 'photos' | 'reviews' | 'stats'
const TABS: { id: Tab; icon: React.ReactNode }[] = [
  { id: 'bookings', icon: <CalendarCheck size={16} aria-hidden /> },
  { id: 'calendar', icon: <CalendarDays size={16} aria-hidden /> },
  { id: 'photos', icon: <Images size={16} aria-hidden /> },
  { id: 'reviews', icon: <MessageSquareQuote size={16} aria-hidden /> },
  { id: 'stats', icon: <BarChart3 size={16} aria-hidden /> },
]
const SCREENS: Record<Tab, () => React.ReactNode> = {
  bookings: () => <AdminBookings />,
  calendar: () => <AdminCalendar />,
  photos: () => <AdminPhotos />,
  reviews: () => <AdminReviews />,
  stats: () => <AdminStats />,
}
type Access = 'checking' | 'admin' | 'denied'

/** /admin: sign-in, then bookings and photo management. Access is enforced by Supabase RLS, not by this UI. */
export default function AdminPage() {
  const { t, toggleLang } = useLanguage()
  const a = t.admin
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  /** Result of the admin check, tagged with the user it was made for. */
  const [checked, setChecked] = useState<{ userId: string; admin: boolean } | null>(null)
  const [tab, setTab] = useState<Tab>('bookings')

  useEffect(() => {
    document.title = a.title
    // Keep the admin page out of search results.
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [a.title])

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  // The admins table only lets a user read their own row, so a row back means "is admin".
  const userId = session?.user.id
  useEffect(() => {
    if (!supabase || !userId) return
    let live = true
    supabase.from('admins').select('user_id').eq('user_id', userId).maybeSingle()
      .then(({ data }) => { if (live) setChecked({ userId, admin: !!data }) })
    return () => { live = false }
  }, [userId])
  const access: Access = !checked || checked.userId !== userId ? 'checking' : checked.admin ? 'admin' : 'denied'

  const signOut = () => supabase?.auth.signOut()

  let body: React.ReactNode
  if (!supabase) body = <Notice text={a.notConfigured} />
  else if (session === undefined) body = <Notice text={a.loading} />
  else if (!session) body = <AdminLogin />
  else if (access === 'checking') body = <Notice text={a.loading} />
  else if (access === 'denied') body = <Notice text={a.notAdmin} />
  else body = SCREENS[tab]()

  return (
    <div className="min-h-screen bg-[#0b0615] text-white">
      <header className="sticky top-0 z-30 bg-[#0b0615]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-14 flex items-center gap-3">
          <p className="font-serif font-bold text-[#d4af37] truncate">{a.title}</p>
          <div className="ml-auto flex items-center gap-1">
            <button type="button" onClick={toggleLang} className="min-h-11 min-w-11 justify-center px-3 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/5">
              {t.nav.langShort}
            </button>
            <Link to="/" className="min-h-11 min-w-11 justify-center px-3 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/5 inline-flex items-center gap-1.5">
              <ExternalLink size={16} aria-hidden /> <span className="hidden sm:inline">{a.viewSite}</span>
            </Link>
            {session && (
              <button type="button" onClick={signOut} className="min-h-11 min-w-11 justify-center px-3 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/5 inline-flex items-center gap-1.5">
                <LogOut size={16} aria-hidden /> <span className="hidden sm:inline">{a.signOut}</span>
              </button>
            )}
          </div>
        </div>

        {session && access === 'admin' && (
          <nav className="max-w-6xl mx-auto px-4 md:px-6 flex gap-1 overflow-x-auto scrollbar-hide" aria-label={a.title}>
            {TABS.map(x => (
              <TabButton key={x.id} active={tab === x.id} onClick={() => setTab(x.id)} icon={x.icon} label={a.tabs[x.id]} />
            ))}
          </nav>
        )}
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-8">{body}</main>
    </div>
  )
}

function TabButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`shrink-0 min-h-11 px-3 md:px-4 inline-flex items-center gap-2 text-sm font-semibold border-b-2 transition-colors
        ${active ? 'border-[#d4af37] text-[#d4af37]' : 'border-transparent text-gray-300 hover:text-white'}`}
    >
      {icon}{label}
    </button>
  )
}

function Notice({ text }: { text: string }) {
  return <p className="max-w-md mx-auto mt-16 text-center text-gray-300 text-sm leading-relaxed">{text}</p>
}
