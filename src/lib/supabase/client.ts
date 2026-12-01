import { createBrowserClient } from '@supabase/ssr'
import { readSupabaseConfig } from './config'
import type { Database } from './database.types'
import { createFetchWithTimeout } from './timeout-fetch'

// Para componentes de cliente. Só a chave publicável chega aqui; quem protege os dados é a RLS.
export const createClient = () => {
  const { url, publishableKey } = readSupabaseConfig()
  return createBrowserClient<Database>(url, publishableKey, { global: { fetch: createFetchWithTimeout() } })
}
