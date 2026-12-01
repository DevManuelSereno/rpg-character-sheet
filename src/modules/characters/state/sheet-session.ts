import { parseSheet, type CharacterSheet } from '../schema/sheet'
import { loadSheet, readStored, serializeSheet, writeStored, type GetStorage } from './storage'

export const SAVE_DELAY_MS = 800

export type SaveState = 'saved' | 'pending' | 'saving' | 'error' | 'conflict'

export type SheetSnapshot =
  | { status: 'loading' }
  | { status: 'invalid'; reason: string }
  | { status: 'ready'; sheet: CharacterSheet; saveState: SaveState }

export const LOADING: SheetSnapshot = { status: 'loading' }

export type SheetChange = (sheet: CharacterSheet) => CharacterSheet

/** a ficha aberta numa aba e o salvamento dela, sem React: quem desenha assina e lê o retrato atual */
export function createSheetSession({ getStorage, example }: { getStorage: GetStorage; example: () => CharacterSheet }) {
  let snapshot = LOADING
  // o conteúdo salvo que esta aba conhece
  let known: string | null = null
  // há mudança feita aqui que ainda não foi gravada
  let changed = false
  let timer: ReturnType<typeof setTimeout> | undefined
  // quantos editores e ajustes estão abertos, com valores lidos desta versão da ficha
  let holders = 0
  const listeners = new Set<() => void>()

  function publish(next: SheetSnapshot) {
    snapshot = next
    listeners.forEach((listener) => listener())
  }

  function mark(saveState: SaveState) {
    if (snapshot.status === 'ready' && snapshot.saveState !== saveState) publish({ ...snapshot, saveState })
  }

  const cancel = () => clearTimeout(timer)

  /** o que está salvo passa a valer nesta aba */
  function adopt(raw: string) {
    cancel()
    known = raw
    changed = false
    const loaded = loadSheet(raw)
    if (loaded.status === 'ok') publish({ status: 'ready', sheet: loaded.sheet, saveState: 'saved' })
    if (loaded.status === 'invalid') publish(loaded)
  }

  function write() {
    cancel()
    if (snapshot.status !== 'ready') return
    const raw = serializeSheet(snapshot.sheet)
    const result = writeStored(getStorage, raw, known)
    if (result === 'saved') {
      known = raw
      changed = false
    }
    mark(result)
  }

  /** a escrita fica para a volta seguinte, para "Salvando" chegar à tela */
  function save() {
    cancel()
    mark('saving')
    timer = setTimeout(write, 0)
  }

  /** outra aba mexeu no que está salvo */
  function externalChange(raw: string | null) {
    // limpar o armazenamento não tira a ficha daqui; a próxima mudança a grava de novo
    if (snapshot.status === 'loading' || raw === null || raw === known) return
    if (snapshot.status === 'ready') {
      if (raw === serializeSheet(snapshot.sheet)) {
        cancel()
        known = raw
        changed = false
        return mark('saved')
      }
      if (snapshot.saveState !== 'saved' || holders > 0) {
        cancel()
        return mark('conflict')
      }
    }
    adopt(raw)
  }

  function loadOther() {
    const read = readStored(getStorage)
    if (!read.ok) return mark('error')
    if (read.raw !== null) return adopt(read.raw)
    known = null
    save()
  }

  return {
    getSnapshot: () => snapshot,

    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },

    start() {
      if (snapshot.status !== 'loading') return
      const read = readStored(getStorage)
      if (read.ok && read.raw !== null) return adopt(read.raw)
      publish({ status: 'ready', sheet: example(), saveState: read.ok ? 'saved' : 'error' })
    },

    /** falso quando a mudança não vale: a ficha não está aberta ou o resultado seria inválido */
    apply(change: SheetChange): boolean {
      if (snapshot.status !== 'ready') return false
      const sheet = change(snapshot.sheet)
      if (serializeSheet(sheet) === serializeSheet(snapshot.sheet)) return true
      if (!parseSheet(sheet).ok) return false
      changed = true

      // em conflito a mudança fica só aqui, até a pessoa escolher qual versão vale
      if (snapshot.saveState === 'conflict') {
        publish({ ...snapshot, sheet })
        return true
      }
      cancel()
      publish({ status: 'ready', sheet, saveState: 'pending' })
      timer = setTimeout(save, SAVE_DELAY_MS)
      return true
    },

    /** grava na hora o que falta, ao sair da página; verdadeiro quando sobra mudança que se perderia */
    flush(): boolean {
      if (snapshot.status !== 'ready') return false
      if (snapshot.saveState !== 'saved' && snapshot.saveState !== 'conflict') write()
      return changed
    },

    retry() {
      if (snapshot.status === 'ready' && snapshot.saveState === 'error') save()
    },

    /**
     * Com um editor ou ajuste aberto a ficha não é trocada por baixo dele: vira conflito.
     * Devolve a função que solta.
     */
    hold(): () => void {
      holders++
      let released = false
      return () => {
        if (released) return
        released = true
        holders--
        // um conflito que só existia por causa do editor acaba com ele: não há mudança daqui a defender
        const idle = holders === 0 && !changed
        if (idle && snapshot.status === 'ready' && snapshot.saveState === 'conflict') loadOther()
      }
    },

    externalChange,

    /** relê o salvo quando os avisos do navegador podem não ter chegado */
    resync() {
      const read = readStored(getStorage)
      if (read.ok) externalChange(read.raw)
    },

    loadOther,

    keepMine() {
      const read = readStored(getStorage)
      if (!read.ok) return mark('error')
      known = read.raw
      save()
    },

    /** passa por cima do que está salvo: quem chama já confirmou */
    restoreExample() {
      cancel()
      const read = readStored(getStorage)
      known = read.ok ? read.raw : null
      changed = true
      publish({ status: 'ready', sheet: example(), saveState: 'pending' })
      write()
    },

    dispose: cancel,
  }
}

export type SheetSession = ReturnType<typeof createSheetSession>
