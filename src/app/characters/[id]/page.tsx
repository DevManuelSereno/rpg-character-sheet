import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { z } from 'zod'
import { requireSession } from '../../../lib/supabase/require-session'
import { CharacterSheetApp } from '../../../modules/characters/components/sheet/character-sheet-app'
import { characterService } from '../../../modules/characters/services/character-service'

export const metadata: Metadata = { title: 'Ficha · sheet-maker' }

export default async function CharacterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await requireSession()
  // um id que não é uuid nem chega ao banco
  if (!z.uuid().safeParse(id).success) notFound()

  const found = await characterService(supabase).exists(id)
  if (!found.ok) throw new Error('Não foi possível consultar o personagem.')
  if (!found.value) notFound()

  return <CharacterSheetApp key={id} id={id} />
}
