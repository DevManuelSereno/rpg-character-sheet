'use server'

import { redirect } from 'next/navigation'
import { requireSession } from '../lib/supabase/require-session'
import { demoSheet } from '../modules/characters/fixtures/demo'
import { characterService } from '../modules/characters/services/character-service'

// Provisório: a criação de verdade (formulário e dashboard) é a etapa 7.5 e leva este arquivo embora.
export async function createExample() {
  const supabase = await requireSession()
  const created = await characterService(supabase).create(demoSheet())
  redirect(created.ok ? `/characters/${created.value.id}` : '/?erro=1')
}
