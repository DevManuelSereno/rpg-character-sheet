type SupabaseConfig = { url: string; publishableKey: string }

// As variáveis NEXT_PUBLIC_* só chegam ao navegador se forem lidas com o nome inteiro, por isso não há loop aqui.
export const readSupabaseConfig = (
  env: Record<string, string | undefined> = {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  },
): SupabaseConfig => {
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const publishableKey = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  const missing = [
    !url && 'NEXT_PUBLIC_SUPABASE_URL',
    !publishableKey && 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
  ].filter(Boolean)

  if (!url || !publishableKey) {
    throw new Error(`Faltam variáveis de ambiente do Supabase: ${missing.join(', ')}. Veja o .env.example.`)
  }
  return { url, publishableKey }
}
