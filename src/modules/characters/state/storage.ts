import { SCHEMA_VERSION, parseSheet, type CharacterSheet } from '../schema/sheet'

export const STORAGE_KEY = 'sheet-maker:prototype'

type Stored = Pick<Storage, 'getItem' | 'setItem'>
/** uma função, porque só tocar em `localStorage` já pode lançar */
export type GetStorage = () => Stored

export type Loaded =
  | { status: 'empty' }
  | { status: 'ok'; sheet: CharacterSheet }
  | { status: 'invalid'; reason: string }

const UNREADABLE = 'O conteúdo salvo não é uma ficha legível.'

/** o ponto único de migração entre versões de `sheet_data` */
export function loadSheet(raw: string | null): Loaded {
  if (raw === null) return { status: 'empty' }

  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return { status: 'invalid', reason: UNREADABLE }
  }
  if (typeof data !== 'object' || data === null || !('schemaVersion' in data)) {
    return { status: 'invalid', reason: UNREADABLE }
  }
  if (data.schemaVersion !== SCHEMA_VERSION) {
    const reason = `A ficha salva é da versão ${String(data.schemaVersion)}, e este app lê a versão ${SCHEMA_VERSION}.`
    return { status: 'invalid', reason }
  }

  const parsed = parseSheet(data)
  if (parsed.ok) return { status: 'ok', sheet: parsed.sheet }
  const fields = parsed.issues.slice(0, 5).map((issue) => issue.path)
  return { status: 'invalid', reason: `A ficha salva tem campos inválidos: ${fields.join(', ')}.` }
}

export const serializeSheet = (sheet: CharacterSheet): string => JSON.stringify(sheet)

export function readStored(getStorage: GetStorage): { ok: true; raw: string | null } | { ok: false } {
  try {
    return { ok: true, raw: getStorage().getItem(STORAGE_KEY) }
  } catch {
    return { ok: false }
  }
}

/**
 * Grava só se o salvo ainda é o que esta aba conhece (`known`), para nunca passar por cima de outra aba.
 * Um armazenamento vazio não tem o que perder.
 */
export function writeStored(getStorage: GetStorage, raw: string, known: string | null): 'saved' | 'conflict' | 'error' {
  try {
    const storage = getStorage()
    const current = storage.getItem(STORAGE_KEY)
    if (current !== null && current !== known && current !== raw) return 'conflict'
    storage.setItem(STORAGE_KEY, raw)
    return 'saved'
  } catch {
    return 'error'
  }
}
