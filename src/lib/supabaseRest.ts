import { SUPABASE_ANON_KEY, SUPABASE_URL } from './config'

/**
 * The two calls public visitors make (read photos, save a booking), done with plain fetch so the
 * supabase-js library (~57 KB gzipped) only loads on /admin. Same anon key, same RLS rules.
 */
export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)

function headers(extra: Record<string, string> = {}) {
  return { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}`, ...extra }
}

async function check(res: Response) {
  if (res.ok) return
  let detail = ''
  try { detail = ((await res.json()) as { message?: string }).message ?? '' } catch { /* not JSON */ }
  throw new Error(`Supabase ${res.status}${detail ? `: ${detail}` : ''}`)
}

/** GET /rest/v1/<table>?<query> */
export async function restSelect<T>(table: string, query: string): Promise<T[]> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, { headers: headers() })
  await check(res)
  return (await res.json()) as T[]
}

/** POST /rest/v1/<table> without reading the row back (visitors may insert bookings but not read them). */
export async function restInsert(table: string, row: object): Promise<void> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: headers({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }),
    body: JSON.stringify(row),
  })
  await check(res)
}

/** POST /rest/v1/rpc/<fn> — calls a database function such as availability(). */
export async function restRpc<T>(fn: string, args: object): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: headers({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(args),
  })
  await check(res)
  return (await res.json()) as T
}
