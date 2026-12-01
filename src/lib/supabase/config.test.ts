import { describe, expect, test } from 'vitest'
import { readSupabaseConfig } from './config'

describe('configuração do Supabase', () => {
  test('devolve a URL e a chave sem espaços sobrando', () => {
    const config = readSupabaseConfig({
      NEXT_PUBLIC_SUPABASE_URL: ' https://exemplo.supabase.co ',
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_teste\n',
    })

    expect(config).toEqual({ url: 'https://exemplo.supabase.co', publishableKey: 'sb_publishable_teste' })
  })

  test('avisa qual variável falta, sem mostrar valor', () => {
    expect(() => readSupabaseConfig({ NEXT_PUBLIC_SUPABASE_URL: 'https://exemplo.supabase.co' })).toThrow(
      'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    )
    expect(() => readSupabaseConfig({})).toThrow(/NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY/)
  })

  test('valor vazio conta como faltando', () => {
    expect(() =>
      readSupabaseConfig({ NEXT_PUBLIC_SUPABASE_URL: '', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'x' }),
    ).toThrow('NEXT_PUBLIC_SUPABASE_URL')
  })
})
