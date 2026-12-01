import type { Metadata } from 'next'
import { requireSession } from '../lib/supabase/require-session'
import { Dashboard } from '../modules/characters/components/dashboard/dashboard'
import { characterService } from '../modules/characters/services/character-service'
import { LogoutButton } from '../modules/auth/logout-button'

export const metadata: Metadata = { title: 'Personagens · sheet-maker' }

// Renderiza a lista aqui mesmo, sem redirecionar: um redirecionamento logo depois do redirecionamento do login deixou a tela em branco.
export default async function Page() {
  const supabase = await requireSession()
  const list = await characterService(supabase).list()

  return (
    <>
      <header className="flex items-center gap-3 border-b border-border bg-surface px-6 py-2">
        <span className="font-display text-short text-title">Fichas</span>
        <span className="flex-1" />
        <LogoutButton />
      </header>
      <Dashboard initial={list.ok ? list.value : null} />
    </>
  )
}
