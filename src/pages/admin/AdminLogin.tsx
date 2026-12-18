import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useLanguage } from '../../lib/languageContext'
import { adminInputCls } from './ui'

export default function AdminLogin() {
  const { t } = useLanguage()
  const a = t.admin
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setBusy(true)
    setError('')
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (err) setError(err.status === 400 ? a.badLogin : err.message)
  }

  return (
    <form onSubmit={submit} className="max-w-sm mx-auto mt-10 rounded-2xl border border-white/10 bg-[#1a0b2e] p-6 space-y-4">
      <h1 className="text-xl font-serif font-bold">{a.signInTitle}</h1>
      <div>
        <label htmlFor="admin-email" className="text-sm text-gray-300 mb-1.5 block">{a.email}</label>
        <input id="admin-email" type="email" autoComplete="username" required value={email}
          onChange={e => setEmail(e.target.value)} className={adminInputCls} />
      </div>
      <div>
        <label htmlFor="admin-password" className="text-sm text-gray-300 mb-1.5 block">{a.password}</label>
        <input id="admin-password" type="password" autoComplete="current-password" required value={password}
          onChange={e => setPassword(e.target.value)} className={adminInputCls} />
      </div>
      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      <button type="submit" disabled={busy} className="btn btn-primary w-full">{busy ? a.signingIn : a.signIn}</button>
    </form>
  )
}
