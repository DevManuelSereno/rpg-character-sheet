import { createBrowserClient } from '@supabase/ssr'
import { readSupabaseConfig } from './config'

// Para componentes de cliente. Só a chave publicável chega aqui; quem protege os dados é a RLS.
export const createClient = () => {
  const { url, publishableKey } = readSupabaseConfig()
  return createBrowserClient(url, publishableKey)
}
