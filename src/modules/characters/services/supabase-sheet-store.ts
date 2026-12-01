import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../../../lib/supabase/database.types'
import { parseSheet } from '../schema/sheet'
import type { SheetStore } from '../state/sheet-store'
import { serializeSheet } from '../state/storage'
import { toRow } from './summary'

export type Client = SupabaseClient<Database>

/** o JSONB do Postgres reordena as chaves: passar pelo schema devolve a ordem que a sessão compara */
const normalize = (data: unknown) => {
  const parsed = parseSheet(data)
  return parsed.ok ? serializeSheet(parsed.sheet) : JSON.stringify(data)
}

/**
 * A ficha de um personagem no Supabase. A versão é a `revision`: o banco a incrementa a cada gravação, e a
 * gravação só vale se ainda for a que esta aba conhece (`update ... where revision = known`).
 */
export const supabaseSheetStore = (client: Client, id: string): SheetStore => ({
  async read() {
    try {
      const { data, error } = await client.from('characters').select('sheet_data, revision').eq('id', id).maybeSingle()
      if (error) return { ok: false }
      if (!data) return { ok: true, stored: null }
      return { ok: true, stored: { raw: normalize(data.sheet_data), version: String(data.revision) } }
    } catch {
      return { ok: false }
    }
  },

  async write(raw, known) {
    // sem versão conhecida não dá para saber se o guardado mudou: tratar como conflito é o lado seguro
    if (known === null) return { status: 'conflict' }
    try {
      const parsed = parseSheet(JSON.parse(raw))
      if (!parsed.ok) return { status: 'error' }

      // o `.select()` devolve as linhas afetadas e depende da política de SELECT: sem ela, tudo viraria conflito
      const { data, error } = await client
        .from('characters')
        .update(toRow(parsed.sheet))
        .eq('id', id)
        .eq('revision', Number(known))
        .select('revision')
      if (error) return { status: 'error' }

      const row = data[0]
      return row ? { status: 'saved', version: String(row.revision) } : { status: 'conflict' }
    } catch {
      return { status: 'error' }
    }
  },
})
