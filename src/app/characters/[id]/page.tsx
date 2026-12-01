import { notFound } from 'next/navigation'
import { z } from 'zod'
import { requireSession } from '../../../lib/supabase/require-session'
import { CharacterSheetApp } from '../../../modules/characters/components/sheet/character-sheet-app'

export default async function CharacterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await requireSession()
  // um id que não é uuid nem chega ao banco
  if (!z.uuid().safeParse(id).success) notFound()

  // a RLS esconde as fichas dos outros: para quem não é o dono, "não existe" e "não é seu" são a mesma resposta
  const { data, error } = await supabase.from('characters').select('id').eq('id', id).maybeSingle()
  if (error) throw new Error('Não foi possível consultar o personagem.')
  if (!data) notFound()

  return <CharacterSheetApp key={id} id={id} />
}
