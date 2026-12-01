import { parseSheet, type CharacterSheet } from '../schema/sheet'
import type { SheetStore, Stored, StoreRead, StoreWrite } from './sheet-store'
import { loadSheet, serializeSheet } from './storage'

export const SAVE_DELAY_MS = 800

export type SaveState = 'saved' | 'pending' | 'saving' | 'error' | 'conflict'

export type SheetSnapshot =
  | { status: 'loading' }
  // a ficha guardada não abre; `unavailable`: não foi possível ler, ou ela não existe
  | { status: 'invalid'; reason: string }
  | { status: 'unavailable'; reason: string }
  | { status: 'ready'; sheet: CharacterSheet; saveState: SaveState }

export const LOADING: SheetSnapshot = { status: 'loading' }

export type SheetChange = (sheet: CharacterSheet) => CharacterSheet

/**
 * A ficha aberta numa aba e o salvamento dela, sem React: quem desenha assina e lê o retrato atual.
 * Ler vazio ou falhar deixa a ficha indisponível: nunca se inventa uma ficha no lugar da guardada.
 */
export function createSheetSession({ store }: { store: SheetStore }) {
  let snapshot = LOADING
  // a versão guardada que esta aba conhece (no navegador é o conteúdo; no banco, a revisão)
  let known: string | null = null
  // há mudança feita aqui que ainda não foi gravada
  let changed = false
  let timer: ReturnType<typeof setTimeout> | undefined
  // quantos editores e ajustes estão abertos, com valores lidos desta versão da ficha
  let holders = 0
  let starting = false
  // um envio por vez: o que for pedido durante um envio sai depois dele, com a versão nova
  let sending = false
  let sendAgain = false
  let running: Promise<void> = Promise.resolve()
  // sobe quando a versão conhecida muda por outro caminho: a resposta de um envio anterior deixa de valer
  let epoch = 0
  // sobe quando um envio começa e quando termina: uma leitura que cruzou com um deles pode trazer a versão de antes
  let activity = 0
  const listeners = new Set<() => void>()

  function publish(next: SheetSnapshot) {
    snapshot = next
    listeners.forEach((listener) => listener())
  }

  function mark(saveState: SaveState) {
    if (snapshot.status === 'ready' && snapshot.saveState !== saveState) publish({ ...snapshot, saveState })
  }

  const cancel = () => clearTimeout(timer)

  function know(version: string | null) {
    known = version
    epoch++
  }

  async function read(): Promise<StoreRead> {
    try {
      return await store.read()
    } catch {
      return { ok: false }
    }
  }

  /** o que está guardado passa a valer nesta aba */
  function adopt(stored: Stored) {
    cancel()
    know(stored.version)
    changed = false
    const loaded = loadSheet(stored.raw)
    if (loaded.status === 'ok') publish({ status: 'ready', sheet: loaded.sheet, saveState: 'saved' })
    if (loaded.status === 'invalid') publish(loaded)
  }

  /** o que a resposta de um envio muda na tela; só vale se a versão conhecida não mudou nesse meio tempo */
  function settle(result: StoreWrite, raw: string) {
    if (result.status === 'saved') {
      known = result.version
      // mudou durante o envio: o próximo envio leva a mudança, e a ficha segue pendente
      if (snapshot.status !== 'ready' || serializeSheet(snapshot.sheet) !== raw) return
      changed = false
      // nada mais a gravar: um envio agendado só repetiria o que já está guardado
      cancel()
      if (snapshot.saveState === 'saving' || snapshot.saveState === 'pending') mark('saved')
      return
    }
    cancel()
    // um conflito já avisado por outra via não vira "erro"
    if (snapshot.status === 'ready' && snapshot.saveState !== 'conflict') mark(result.status)
  }

  /** a promessa só termina quando a gravação, e a que ela pediu em seguida, acabarem */
  function write(): Promise<void> {
    cancel()
    if (snapshot.status !== 'ready') return Promise.resolve()
    if (sending) {
      sendAgain = true
      return running
    }
    running = send()
    return running
  }

  async function send() {
    if (snapshot.status !== 'ready') return
    sending = true
    activity++
    const raw = serializeSheet(snapshot.sheet)
    const sentAt = epoch
    let result: StoreWrite
    try {
      result = await store.write(raw, known)
    } catch {
      result = { status: 'error' }
    }
    sending = false
    activity++

    const current = sentAt === epoch
    if (current) settle(result, raw)
    if (sendAgain) {
      sendAgain = false
      if (!current || result.status === 'saved') await write()
    }
  }

  /** a escrita fica para a volta seguinte, para "Salvando" chegar à tela */
  function save() {
    cancel()
    mark('saving')
    timer = setTimeout(() => void write(), 0)
  }

  /** outra aba mexeu no que está guardado */
  function externalChange(stored: Stored | null) {
    // limpar o armazenamento não tira a ficha daqui; a próxima mudança a grava de novo
    if (snapshot.status === 'loading' || stored === null || stored.version === known) return
    if (snapshot.status === 'ready') {
      if (stored.raw === serializeSheet(snapshot.sheet)) {
        cancel()
        know(stored.version)
        changed = false
        return mark('saved')
      }
      if (snapshot.saveState !== 'saved' || holders > 0) {
        cancel()
        return mark('conflict')
      }
    }
    adopt(stored)
  }

  const GONE = 'Esta ficha não existe mais.'

  /** um guardado vazio quer dizer que a ficha foi apagada: não há o que gravar de novo */
  function gone() {
    cancel()
    know(null)
    publish({ status: 'unavailable', reason: GONE })
  }

  async function loadOther() {
    const other = await read()
    if (!other.ok) return mark('error')
    if (other.stored !== null) return adopt(other.stored)
    return gone()
  }

  async function start() {
    if (snapshot.status !== 'loading' || starting) return
    starting = true
    const first = await read()
    starting = false
    if (snapshot.status !== 'loading') return
    if (first.ok && first.stored !== null) return adopt(first.stored)
    const reason = first.ok ? GONE : 'Não foi possível ler a ficha. Confira a conexão.'
    publish({ status: 'unavailable', reason })
  }

  return {
    getSnapshot: () => snapshot,

    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },

    start,

    /** tenta abrir de novo uma ficha indisponível */
    async reload() {
      if (snapshot.status !== 'unavailable') return
      publish(LOADING)
      await start()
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

    /**
     * Pede a gravação do que falta, ao sair da página. A gravação é assíncrona, então o que sobra por gravar
     * continua valendo até a resposta: verdadeiro quando há mudança que se perderia.
     */
    flush(): boolean {
      if (snapshot.status !== 'ready') return false
      if (snapshot.saveState !== 'saved' && snapshot.saveState !== 'conflict') void write()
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
        if (idle && snapshot.status === 'ready' && snapshot.saveState === 'conflict') void loadOther()
      }
    },

    externalChange,

    /** relê o guardado quando os avisos do navegador podem não ter chegado */
    async resync() {
      const startedAt = activity
      const current = await read()
      // uma leitura que cruzou com um envio daqui pode trazer a versão de antes dele, e valeria como "outra aba":
      // descartar é seguro, porque a próxima volta de foco relê
      if (!current.ok || sending || activity !== startedAt) return
      externalChange(current.stored)
    },

    /** grava o que falta e espera a resposta: verdadeiro quando não sobra mudança por gravar */
    async flushNow(): Promise<boolean> {
      if (snapshot.status !== 'ready') return true
      if (snapshot.saveState !== 'saved' && snapshot.saveState !== 'conflict') await write()
      return !changed
    },

    loadOther,

    async keepMine() {
      const current = await read()
      if (!current.ok) return mark('error')
      if (current.stored === null) return gone()
      know(current.stored.version)
      save()
    },

    dispose: cancel,
  }
}

export type SheetSession = ReturnType<typeof createSheetSession>
