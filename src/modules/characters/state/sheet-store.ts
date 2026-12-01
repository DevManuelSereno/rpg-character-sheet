/** o que está guardado e a versão dele: no banco, a versão é a revisão que o próprio banco incrementa */
export type Stored = { raw: string; version: string }

export type StoreRead = { ok: true; stored: Stored | null } | { ok: false }

export type StoreWrite = { status: 'saved'; version: string } | { status: 'conflict' } | { status: 'error' }

/** onde a ficha mora. Nunca lança: falha vira `ok: false` ou `status: 'error'`. */
export type SheetStore = {
  read(): Promise<StoreRead>
  /** só grava se o guardado ainda estiver na versão `known`; senão devolve `conflict` */
  write(raw: string, known: string | null): Promise<StoreWrite>
}
