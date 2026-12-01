import { redirect } from 'next/navigation'
import { createClient } from './server'

// Segunda checagem, dentro da página: o proxy sozinho não pode ser a única barreira.
export const requireSession = async () => {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  if (!data?.claims) redirect('/login')
  return supabase
}
