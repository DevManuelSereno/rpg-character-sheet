import { parseSheet, type CharacterSheet } from '../schema/sheet'
import type { Client } from './supabase-sheet-store'
import { toRow } from './summary'

export type CharacterSummary = {
  id: string
  name: string
  level: number
  classes: string
  species: string
  updatedAt: string
}

/** o detalhe do erro não chega à tela: quem chama só diz "não foi possível" e oferece tentar de novo */
export type Outcome<T> = { ok: true; value: T } | { ok: false }

const fail = { ok: false } as const

/** as operações do dashboard sobre `characters`; a RLS garante que só aparecem as fichas do usuário */
export const characterService = (client: Client) => {
  async function list(): Promise<Outcome<CharacterSummary[]>> {
    try {
      const { data, error } = await client
        .from('characters')
        .select('id, name, level, classes, species, updated_at')
        .order('updated_at', { ascending: false })
      if (error) return fail
      const value = data.map((row) => ({
        id: row.id,
        name: row.name,
        level: row.level,
        classes: row.classes,
        species: row.species,
        updatedAt: row.updated_at,
      }))
      return { ok: true, value }
    } catch {
      return fail
    }
  }

  async function create(sheet: CharacterSheet): Promise<Outcome<{ id: string }>> {
    try {
      const { data, error } = await client.from('characters').insert(toRow(sheet)).select('id').single()
      return error ? fail : { ok: true, value: { id: data.id } }
    } catch {
      return fail
    }
  }

  /** uma ficha nova com o conteúdo da original e o nome "Nome (cópia)" */
  async function duplicate(id: string): Promise<Outcome<{ id: string }>> {
    try {
      const { data, error } = await client.from('characters').select('sheet_data').eq('id', id).maybeSingle()
      if (error || !data) return fail
      const parsed = parseSheet(data.sheet_data)
      if (!parsed.ok) return fail

      const { sheet } = parsed
      return await create({ ...sheet, identity: { ...sheet.identity, name: `${sheet.identity.name.trim()} (cópia)` } })
    } catch {
      return fail
    }
  }

  /** apagar o que já não existe também é sucesso: o resultado que se queria já vale */
  async function remove(id: string): Promise<Outcome<null>> {
    try {
      const { error } = await client.from('characters').delete().eq('id', id)
      return error ? fail : { ok: true, value: null }
    } catch {
      return fail
    }
  }

  /** a RLS esconde as fichas dos outros: para quem não é o dono, "não existe" e "não é seu" são a mesma resposta */
  async function exists(id: string): Promise<Outcome<boolean>> {
    try {
      const { data, error } = await client.from('characters').select('id').eq('id', id).maybeSingle()
      return error ? fail : { ok: true, value: data !== null }
    } catch {
      return fail
    }
  }

  return { list, create, duplicate, remove, exists }
}
