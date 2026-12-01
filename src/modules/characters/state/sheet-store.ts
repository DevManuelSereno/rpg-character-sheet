import { readStored, writeStored, type GetStorage } from './storage'

/** o que está guardado e a versão dele: no navegador a versão é o próprio conteúdo; no banco, a revisão */
export type Stored = { raw: string; version: string }

export type StoreRead = { ok: true; stored: Stored | null } | { ok: false }

export type StoreWrite = { status: 'saved'; version: string } | { status: 'conflict' } | { status: 'error' }

/** onde a ficha mora. Nunca lança: falha vira `ok: false` ou `status: 'error'`. */
export type SheetStore = {
  read(): Promise<StoreRead>
  /** só grava se o guardado ainda estiver na versão `known`; senão devolve `conflict` */
  write(raw: string, known: string | null): Promise<StoreWrite>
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
