import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { applyDamage } from '../actions/hit-points'
import { demoSheet } from '../fixtures/demo'
import type { CharacterSheet } from '../schema/sheet'
import { fakeStorage } from './fake-storage'
import { createSheetSession } from './sheet-session'
import { loadSheet, serializeSheet } from './storage'

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const damaged = (amount: number) => applyDamage(demoSheet(), amount)
const stored = (amount: number) => serializeSheet(damaged(amount))

function open(initial: string | null = null) {
  const storage = fakeStorage(initial)
  const session = createSheetSession({ getStorage: () => storage, example: demoSheet })
  return { storage, session }
}

function started(initial: string | null = null) {
  const opened = open(initial)
  opened.session.start()
  return opened
}

function ready(session: ReturnType<typeof open>['session']) {
  const snapshot = session.getSnapshot()
  if (snapshot.status !== 'ready') throw new Error(`esperava a ficha pronta, veio ${snapshot.status}`)
  return snapshot
}

const hurt = (amount: number) => (sheet: CharacterSheet) => applyDamage(sheet, amount)
const hp = (session: ReturnType<typeof open>['session']) => ready(session).sheet.combat.hp.current

describe('abrir a ficha', () => {
  test('antes de começar está carregando', () => {
    expect(open().session.getSnapshot()).toEqual({ status: 'loading' })
  })

  test('sem nada salvo mostra o exemplo e não escreve', () => {
    const { session, storage } = started()

    expect(ready(session)).toMatchObject({ sheet: demoSheet(), saveState: 'saved' })
    expect(storage.writes).toBe(0)
  })

  test('mostra a ficha salva', () => {
    expect(hp(started(stored(4)).session)).toBe(20)
  })

  test('ficha salva inválida vira erro e nada é escrito', () => {
    const { session, storage } = started('{quebrado')

    expect(session.getSnapshot()).toMatchObject({ status: 'invalid' })
    expect(session.apply(hurt(1))).toBe(false)
    session.flush()
    vi.runAllTimers()
    expect(storage.value).toBe('{quebrado')
  })

  test('restaurar o exemplo substitui a ficha inválida', () => {
    const { session, storage } = started('{quebrado')

    session.restoreExample()

    expect(ready(session)).toMatchObject({ sheet: demoSheet(), saveState: 'saved' })
    expect(storage.value).toBe(serializeSheet(demoSheet()))
  })
})

describe('salvar', () => {
  test('espera 800 ms: pendente, salvando, salvo', () => {
    const { session, storage } = started()

    expect(session.apply(hurt(4))).toBe(true)
    expect(ready(session).saveState).toBe('pending')
    vi.advanceTimersByTime(799)
    expect(storage.writes).toBe(0)
    vi.advanceTimersByTime(1)
    expect(ready(session).saveState).toBe('saving')
    vi.advanceTimersByTime(1)
    expect(ready(session).saveState).toBe('saved')
    expect(storage.value).toBe(stored(4))
  })

  test('mudanças seguidas viram uma escrita só, com a última', () => {
    const { session, storage } = started()

    session.apply(hurt(1))
    vi.advanceTimersByTime(500)
    session.apply(hurt(3))
    vi.runAllTimers()

    expect(storage.writes).toBe(1)
    expect(storage.value).toBe(stored(4))
  })

  test('descarta a mudança que deixaria a ficha inválida', () => {
    const { session } = started()
    const before = session.getSnapshot()

    const accepted = session.apply((sheet) => ({ ...sheet, identity: { ...sheet.identity, name: ' ' } }))

    expect(accepted).toBe(false)
    expect(session.getSnapshot()).toBe(before)
  })

  test('mudança que não muda nada não marca como pendente', () => {
    const { session, storage } = started()

    expect(session.apply((sheet) => sheet)).toBe(true)
    vi.runAllTimers()

    expect(ready(session).saveState).toBe('saved')
    expect(storage.writes).toBe(0)
  })

  test('sair da página salva o que está pendente', () => {
    const { session, storage } = started()
    session.apply(hurt(4))

    session.flush()

    expect(storage.value).toBe(stored(4))
    expect(ready(session).saveState).toBe('saved')
  })

  test('sair da página sem pendência não escreve', () => {
    const { session, storage } = started(stored(4))

    session.flush()

    expect(storage.writes).toBe(0)
  })

  test('encerrar cancela a escrita agendada', () => {
    const { session, storage } = started()
    session.apply(hurt(4))

    session.dispose()
    vi.runAllTimers()

    expect(storage.writes).toBe(0)
  })

  test('avisa quem está olhando a cada mudança', () => {
    const { session } = started()
    const listener = vi.fn()
    const unsubscribe = session.subscribe(listener)

    session.apply(hurt(1))
    vi.runAllTimers()
    expect(listener).toHaveBeenCalledTimes(3)

    unsubscribe()
    session.apply(hurt(1))
    expect(listener).toHaveBeenCalledTimes(3)
  })
})

describe('sair da página', () => {
  test('sem nada por gravar, não há o que perder', () => {
    expect(open().session.flush()).toBe(false)
    expect(started().session.flush()).toBe(false)
    expect(started('{quebrado').session.flush()).toBe(false)
  })

  test('o pendente é gravado na hora, e aí não sobra nada', () => {
    const { session } = started()
    session.apply(hurt(4))

    expect(session.flush()).toBe(false)
  })

  test('avisa que sobrou mudança quando não consegue gravar', () => {
    const { session, storage } = started()
    storage.full = true
    session.apply(hurt(4))

    expect(session.flush()).toBe(true)
  })

  test('em conflito, o que foi mudado aqui só existe nesta aba', () => {
    const { session, storage } = started()
    session.apply(hurt(1))
    storage.value = stored(7)
    vi.runAllTimers()
    session.apply(hurt(1))

    expect(session.flush()).toBe(true)
    expect(storage.value).toBe(stored(7))
  })

  test('um conflito sem mudança própria não tem o que perder', () => {
    const { session, storage } = started()
    session.hold()
    storage.value = stored(7)
    session.externalChange(storage.value)

    expect(session.flush()).toBe(false)
  })
})

describe('conflito aberto só por causa de um editor', () => {
  const heldConflict = () => {
    const opened = started()
    const release = opened.session.hold()
    opened.storage.value = stored(7)
    opened.session.externalChange(opened.storage.value)
    return { ...opened, release }
  }

  test('fechar sem ter mudado nada recarrega o que a outra aba salvou', () => {
    const { session, storage, release } = heldConflict()

    release()

    expect(hp(session)).toBe(17)
    expect(ready(session).saveState).toBe('saved')
    expect(storage.value).toBe(stored(7))
  })

  test('com mudança feita aqui, o conflito continua até a pessoa escolher', () => {
    const { session, storage, release } = heldConflict()
    session.apply(hurt(1))

    release()
    vi.runAllTimers()

    expect(ready(session).saveState).toBe('conflict')
    expect(hp(session)).toBe(23)
    expect(storage.value).toBe(stored(7))
  })

  test('enquanto houver outro aberto, nada é recarregado', () => {
    const { session, release } = heldConflict()
    session.hold()

    release()

    expect(ready(session).saveState).toBe('conflict')
    expect(hp(session)).toBe(24)
  })
})

describe('aba que volta da memória do navegador', () => {
  test('confere o salvo, porque os avisos não chegaram', () => {
    const { session, storage } = started()
    storage.value = stored(7)

    session.resync()

    expect(hp(session)).toBe(17)
    expect(ready(session).saveState).toBe('saved')
  })

  test('com armazenamento bloqueado, fica como está', () => {
    const { session, storage } = started(stored(4))
    storage.blocked = true

    session.resync()

    expect(hp(session)).toBe(20)
  })
})

describe('armazenamento que falha', () => {
  test('a ficha continua usável e o erro aparece', () => {
    const { session, storage } = started()
    storage.full = true

    expect(session.apply(hurt(4))).toBe(true)
    vi.runAllTimers()

    expect(ready(session).saveState).toBe('error')
    expect(hp(session)).toBe(20)
  })

  test('tentar de novo salva quando o armazenamento volta', () => {
    const { session, storage } = started()
    storage.full = true
    session.apply(hurt(4))
    vi.runAllTimers()
    storage.full = false

    session.retry()
    vi.runAllTimers()

    expect(ready(session).saveState).toBe('saved')
    expect(storage.value).toBe(stored(4))
  })

  test('bloqueado desde o começo, abre o exemplo já com o erro', () => {
    const { session, storage } = open()
    storage.blocked = true
    session.start()

    expect(ready(session)).toMatchObject({ sheet: demoSheet(), saveState: 'error' })
    expect(session.apply(hurt(4))).toBe(true)
    vi.runAllTimers()
    expect(ready(session).saveState).toBe('error')
  })

  test('se a leitura falhou, não grava por cima do que já existia', () => {
    const { session, storage } = open(stored(7))
    storage.blocked = true
    session.start()
    storage.blocked = false

    session.apply(hurt(1))
    vi.runAllTimers()

    expect(ready(session).saveState).toBe('conflict')
    expect(storage.value).toBe(stored(7))
  })
})

describe('a mesma ficha em outra aba', () => {
  test('sem pendência, recarrega o que a outra salvou', () => {
    const { session, storage } = started()
    storage.value = stored(7)

    session.externalChange(storage.value)

    expect(hp(session)).toBe(17)
    expect(ready(session).saveState).toBe('saved')
  })

  test('com pendência, avisa e não grava', () => {
    const { session, storage } = started()
    session.apply(hurt(1))
    storage.value = stored(7)

    session.externalChange(storage.value)
    vi.runAllTimers()
    session.flush()

    expect(ready(session).saveState).toBe('conflict')
    expect(hp(session)).toBe(23)
    expect(storage.value).toBe(stored(7))
  })

  test('percebe a outra aba na hora de gravar, mesmo sem o aviso do navegador', () => {
    const { session, storage } = started()
    session.apply(hurt(1))
    storage.value = stored(7)

    vi.runAllTimers()

    expect(ready(session).saveState).toBe('conflict')
    expect(storage.value).toBe(stored(7))
  })

  test('em conflito, editar não grava', () => {
    const { session, storage } = started()
    session.apply(hurt(1))
    storage.value = stored(7)
    vi.runAllTimers()

    session.apply(hurt(1))
    vi.runAllTimers()

    expect(ready(session).saveState).toBe('conflict')
    expect(hp(session)).toBe(22)
    expect(storage.value).toBe(stored(7))
  })

  const conflicted = () => {
    const opened = started()
    opened.session.apply(hurt(1))
    opened.storage.value = stored(7)
    vi.runAllTimers()
    return opened
  }

  test('usar a outra versão descarta a daqui', () => {
    const { session, storage } = conflicted()

    session.loadOther()

    expect(hp(session)).toBe(17)
    expect(ready(session).saveState).toBe('saved')
    expect(storage.value).toBe(stored(7))
  })

  test('manter a minha grava a daqui', () => {
    const { session, storage } = conflicted()

    session.keepMine()
    vi.runAllTimers()

    expect(ready(session).saveState).toBe('saved')
    expect(storage.value).toBe(stored(1))
  })

  test('outra aba salvou algo ilegível: mostra o erro e não mexe', () => {
    const { session, storage } = started()
    storage.value = '{quebrado'

    session.externalChange(storage.value)
    vi.runAllTimers()

    expect(session.getSnapshot()).toMatchObject({ status: 'invalid' })
    expect(storage.value).toBe('{quebrado')
  })

  test('com um editor aberto, avisa em vez de recarregar', () => {
    const { session, storage } = started()
    session.hold()
    storage.value = stored(7)

    session.externalChange(storage.value)
    vi.runAllTimers()

    expect(ready(session).saveState).toBe('conflict')
    expect(hp(session)).toBe(24)
    expect(storage.value).toBe(stored(7))
  })

  test('com o editor fechado, volta a recarregar sozinha', () => {
    const { session, storage } = started()
    const release = session.hold()
    release()
    storage.value = stored(7)

    session.externalChange(storage.value)

    expect(hp(session)).toBe(17)
  })

  test('segue travada enquanto houver algum aberto, e soltar duas vezes conta uma', () => {
    const { session, storage } = started()
    const releaseEditor = session.hold()
    const releaseDialog = session.hold()
    releaseDialog()
    releaseDialog()
    storage.value = stored(7)

    session.externalChange(storage.value)

    expect(ready(session).saveState).toBe('conflict')
    releaseEditor()
  })

  test('com um editor aberto, as mudanças daqui continuam sendo salvas', () => {
    const { session, storage } = started()
    session.hold()

    session.apply(hurt(4))
    vi.runAllTimers()

    expect(ready(session).saveState).toBe('saved')
    expect(storage.value).toBe(stored(4))
  })

  test('armazenamento limpo por fora: a ficha daqui fica e volta a ser salva na próxima mudança', () => {
    const { session, storage } = started(stored(4))
    storage.value = null

    session.externalChange(null)
    expect(hp(session)).toBe(20)
    session.apply(hurt(1))
    vi.runAllTimers()

    expect(ready(session).saveState).toBe('saved')
    // compara o conteúdo: a ficha que passou pelo schema grava as chaves em outra ordem
    expect(loadSheet(storage.value)).toEqual({ status: 'ok', sheet: damaged(5) })
  })
})
