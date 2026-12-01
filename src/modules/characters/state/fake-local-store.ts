import type { SheetStore, Stored } from './sheet-store'
import { STORAGE_KEY } from './storage'

// Só para os testes da sessão: o `localStorage` do protótipo como SheetStore, com a mesma regra de versão (o conteúdo).
// O app grava no banco e não usa nada daqui.

type Storing = Pick<Storage, 'getItem' | 'setItem'>
/** uma função, porque só tocar em `localStorage` já pode lançar */
export type GetStorage = () => Storing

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

export const localStored = (raw: string | null): Stored | null => (raw === null ? null : { raw, version: raw })

export const localSheetStore = (getStorage: GetStorage): SheetStore => ({
  async read() {
    const read = readStored(getStorage)
    return read.ok ? { ok: true, stored: localStored(read.raw) } : { ok: false }
  },
  async write(raw, known) {
    const status = writeStored(getStorage, raw, known)
    return status === 'saved' ? { status, version: raw } : { status }
  },
})
