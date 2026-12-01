import type { Json } from '../../../lib/supabase/database.types'
import { totalLevel } from '../calc/abilities'
import type { CharacterSheet } from '../schema/sheet'

/** o que a lista de personagens mostra e busca, sem abrir a ficha */
export const summarize = (sheet: CharacterSheet) => ({
  name: sheet.identity.name.trim(),
  level: totalLevel(sheet),
  classes: sheet.identity.classes
    .map((entry) => entry.name.trim())
    .filter(Boolean)
    .join(' / '),
  species: sheet.identity.species.trim(),
})

/** as colunas de `characters` que dependem da ficha; o app grava o resumo e o `sheet_data` no mesmo comando */
export const toRow = (sheet: CharacterSheet) => ({
  ...summarize(sheet),
  schema_version: sheet.schemaVersion,
  sheet_data: sheet as unknown as NonNullable<Json>,
})
