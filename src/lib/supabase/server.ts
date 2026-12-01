import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { readSupabaseConfig } from './config'
import type { Database } from './database.types'

// Para Server Components, Server Actions e route handlers. Um cliente novo por requisição, nunca compartilhado.
export const createClient = async () => {
  const { url, publishableKey } = readSupabaseConfig()
  const cookieStore = await cookies()

  return createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          for (const { name, value, options } of cookiesToSet) cookieStore.set(name, value, options)
        } catch {
          // Server Component não grava cookie; o proxy já renovou a sessão, então ignorar é seguro.
        }
      },
    },
  })
}
