import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { applyDamage } from '../actions/hit-points'
import { demoSheet } from '../fixtures/demo'
import type { CharacterSheet } from '../schema/sheet'
import { fakeStorage } from './fake-storage'
import { createSheetSession } from './sheet-session'
import { localSheetStore, localStored } from './fake-local-store'
import type { SheetStore, Stored, StoreWrite } from './sheet-store'
import { loadSheet, serializeSheet } from './storage'

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const damaged = (amount: number) => applyDamage(demoSheet(), amount)
/** como a sessão grava: a ficha que passou pelo schema, com as chaves na ordem dele */
const stored = (amount: number) => {
  const loaded = loadSheet(serializeSheet(damaged(amount)))
  if (loaded.status !== 'ok') throw new Error('a ficha de teste deveria abrir')
  return serializeSheet(loaded.sheet)
}

/** deixa passar os temporizadores e as respostas do armazenamento */
const settle = () => vi.runAllTimersAsync()

function open(initial: string | null = stored(0)) {
  const storage = fakeStorage(initial)
  const session = createSheetSession({ store: localSheetStore(() => storage) })
  return { storage, session }
}

async function started(initial: string | null = stored(0)) {
  const opened = open(initial)
  await opened.session.start()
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

  test('abre a ficha guardada sem escrever nada', async () => {
    const { session, storage } = await started()

    expect(ready(session)).toMatchObject({ sheet: demoSheet(), saveState: 'saved' })
    expect(storage.writes).toBe(0)
  })

  test('sem nada guardado, a ficha fica indisponível e nada é escrito', async () => {
    const { session, storage } = await started(null)

    expect(session.getSnapshot()).toMatchObject({ status: 'unavailable' })
    expect(session.apply(hurt(1))).toBe(false)
    await settle()
    expect(storage.writes).toBe(0)
  })

  test('mostra a ficha salva', async () => {
    expect(hp((await started(stored(4))).session)).toBe(20)
  })

  test('começar duas vezes seguidas abre uma vez só', async () => {
    const { session } = open(stored(4))
    const listener = vi.fn()
    session.subscribe(listener)

    await Promise.all([session.start(), session.start()])

    expect(listener).toHaveBeenCalledTimes(1)
  })

  test('ficha salva inválida vira erro e nada é escrito', async () => {
    const { session, storage } = await started('{quebrado')

    expect(session.getSnapshot()).toMatchObject({ status: 'invalid' })
    expect(session.apply(hurt(1))).toBe(false)
    session.flush()
    await settle()
    expect(storage.value).toBe('{quebrado')
  })
})

describe('salvar', () => {
  test('espera 800 ms: pendente, salvando, salvo', async () => {
    const { session, storage } = await started()

    expect(session.apply(hurt(4))).toBe(true)
    expect(ready(session).saveState).toBe('pending')
    await vi.advanceTimersByTimeAsync(799)
    expect(storage.writes).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(ready(session).saveState).toBe('saving')
    await vi.advanceTimersByTimeAsync(1)
    expect(ready(session).saveState).toBe('saved')
    expect(storage.value).toBe(stored(4))
  })

  test('mudanças seguidas viram uma escrita só, com a última', async () => {
    const { session, storage } = await started()

    session.apply(hurt(1))
    await vi.advanceTimersByTimeAsync(500)
    session.apply(hurt(3))
    await settle()

    expect(storage.writes).toBe(1)
    expect(storage.value).toBe(stored(4))
  })

  test('descarta a mudança que deixaria a ficha inválida', async () => {
    const { session } = await started()
    const before = session.getSnapshot()

    const accepted = session.apply((sheet) => ({ ...sheet, identity: { ...sheet.identity, name: ' ' } }))

    expect(accepted).toBe(false)
    expect(session.getSnapshot()).toBe(before)
  })

  test('mudança que não muda nada não marca como pendente', async () => {
    const { session, storage } = await started()

    expect(session.apply((sheet) => sheet)).toBe(true)
    await settle()

    expect(ready(session).saveState).toBe('saved')
    expect(storage.writes).toBe(0)
  })

  test('sair da página salva o que está pendente', async () => {
    const { session, storage } = await started()
    session.apply(hurt(4))

    session.flush()
    await settle()

    expect(storage.value).toBe(stored(4))
    expect(ready(session).saveState).toBe('saved')
  })

  test('sair da página sem pendência não escreve', async () => {
    const { session, storage } = await started(stored(4))

    session.flush()
    await settle()

    expect(storage.writes).toBe(0)
  })

  test('encerrar cancela a escrita agendada', async () => {
    const { session, storage } = await started()
    session.apply(hurt(4))

    session.dispose()
    await settle()

    expect(storage.writes).toBe(0)
  })

  test('avisa quem está olhando a cada mudança', async () => {
    const { session } = await started()
    const listener = vi.fn()
    const unsubscribe = session.subscribe(listener)

    session.apply(hurt(1))
    await settle()
    expect(listener).toHaveBeenCalledTimes(3)

    unsubscribe()
    session.apply(hurt(1))
    expect(listener).toHaveBeenCalledTimes(3)
  })
})

describe('sair da página', () => {
  test('sem nada por gravar, não há o que perder', async () => {
    expect(open().session.flush()).toBe(false)
    expect((await started()).session.flush()).toBe(false)
    expect((await started('{quebrado')).session.flush()).toBe(false)
  })

  test('o pendente é gravado na hora; enquanto a gravação não termina, ainda há o que perder', async () => {
    const { session } = await started()
    session.apply(hurt(4))

    expect(session.flush()).toBe(true)
    await settle()
    expect(session.flush()).toBe(false)
  })

  test('avisa que sobrou mudança quando não consegue gravar', async () => {
    const { session, storage } = await started()
    storage.full = true
    session.apply(hurt(4))

    session.flush()
    await settle()

    expect(session.flush()).toBe(true)
  })

  test('em conflito, o que foi mudado aqui só existe nesta aba', async () => {
    const { session, storage } = await started()
    session.apply(hurt(1))
    storage.value = stored(7)
    await settle()
    session.apply(hurt(1))

    expect(session.flush()).toBe(true)
    expect(storage.value).toBe(stored(7))
  })

  test('um conflito sem mudança própria não tem o que perder', async () => {
    const { session, storage } = await started()
    session.hold()
    storage.value = stored(7)
    session.externalChange(localStored(storage.value))

    expect(session.flush()).toBe(false)
  })
})

describe('conflito aberto só por causa de um editor', () => {
  const heldConflict = async () => {
    const opened = await started()
    const release = opened.session.hold()
    opened.storage.value = stored(7)
    opened.session.externalChange(localStored(opened.storage.value))
    return { ...opened, release }
  }

  test('fechar sem ter mudado nada recarrega o que a outra aba salvou', async () => {
    const { session, storage, release } = await heldConflict()

    release()
    await settle()

    expect(hp(session)).toBe(17)
    expect(ready(session).saveState).toBe('saved')
    expect(storage.value).toBe(stored(7))
  })

  test('com mudança feita aqui, o conflito continua até a pessoa escolher', async () => {
    const { session, storage, release } = await heldConflict()
    session.apply(hurt(1))

    release()
    await settle()

    expect(ready(session).saveState).toBe('conflict')
    expect(hp(session)).toBe(23)
    expect(storage.value).toBe(stored(7))
  })

  test('enquanto houver outro aberto, nada é recarregado', async () => {
    const { session, release } = await heldConflict()
    session.hold()

    release()
    await settle()

    expect(ready(session).saveState).toBe('conflict')
    expect(hp(session)).toBe(24)
  })
})

describe('aba que volta da memória do navegador', () => {
  test('confere o salvo, porque os avisos não chegaram', async () => {
    const { session, storage } = await started()
    storage.value = stored(7)

    await session.resync()

    expect(hp(session)).toBe(17)
    expect(ready(session).saveState).toBe('saved')
  })

  test('com armazenamento bloqueado, fica como está', async () => {
    const { session, storage } = await started(stored(4))
    storage.blocked = true

    await session.resync()

    expect(hp(session)).toBe(20)
  })
})

describe('armazenamento que falha', () => {
  test('a ficha continua usável e o erro aparece', async () => {
    const { session, storage } = await started()
    storage.full = true

    expect(session.apply(hurt(4))).toBe(true)
    await settle()

    expect(ready(session).saveState).toBe('error')
    expect(hp(session)).toBe(20)
  })

  test('tentar de novo salva quando o armazenamento volta', async () => {
    const { session, storage } = await started()
    storage.full = true
    session.apply(hurt(4))
    await settle()
    storage.full = false

    session.retry()
    await settle()

    expect(ready(session).saveState).toBe('saved')
    expect(storage.value).toBe(stored(4))
  })

  test('bloqueado desde o começo, a ficha fica indisponível, em vez de mostrar uma no lugar', async () => {
    const { session, storage } = open()
    storage.blocked = true
    await session.start()

    expect(session.getSnapshot()).toMatchObject({ status: 'unavailable', reason: expect.stringContaining('conexão') })
    expect(session.apply(hurt(4))).toBe(false)
  })

  test('se a leitura falhou, não grava por cima do que já existia', async () => {
    const { session, storage } = open(stored(7))
    storage.blocked = true
    await session.start()
    storage.blocked = false

    expect(session.apply(hurt(1))).toBe(false)
    await settle()

    expect(storage.writes).toBe(0)
    expect(storage.value).toBe(stored(7))
  })
})

describe('a mesma ficha em outra aba', () => {
  test('sem pendência, recarrega o que a outra salvou', async () => {
    const { session, storage } = await started()
    storage.value = stored(7)

    session.externalChange(localStored(storage.value))

    expect(hp(session)).toBe(17)
    expect(ready(session).saveState).toBe('saved')
  })

  test('com pendência, avisa e não grava', async () => {
    const { session, storage } = await started()
    session.apply(hurt(1))
    storage.value = stored(7)

    session.externalChange(localStored(storage.value))
    await settle()
    session.flush()
    await settle()

    expect(ready(session).saveState).toBe('conflict')
    expect(hp(session)).toBe(23)
    expect(storage.value).toBe(stored(7))
  })

  test('percebe a outra aba na hora de gravar, mesmo sem o aviso do navegador', async () => {
    const { session, storage } = await started()
    session.apply(hurt(1))
    storage.value = stored(7)

    await settle()

    expect(ready(session).saveState).toBe('conflict')
    expect(storage.value).toBe(stored(7))
  })

  test('em conflito, editar não grava', async () => {
    const { session, storage } = await started()
    session.apply(hurt(1))
    storage.value = stored(7)
    await settle()

    session.apply(hurt(1))
    await settle()

    expect(ready(session).saveState).toBe('conflict')
    expect(hp(session)).toBe(22)
    expect(storage.value).toBe(stored(7))
  })

  const conflicted = async () => {
    const opened = await started()
    opened.session.apply(hurt(1))
    opened.storage.value = stored(7)
    await settle()
    return opened
  }

  test('usar a outra versão descarta a daqui', async () => {
    const { session, storage } = await conflicted()

    await session.loadOther()

    expect(hp(session)).toBe(17)
    expect(ready(session).saveState).toBe('saved')
    expect(storage.value).toBe(stored(7))
  })

  test('manter a minha grava a daqui', async () => {
    const { session, storage } = await conflicted()

    await session.keepMine()
    await settle()

    expect(ready(session).saveState).toBe('saved')
    expect(storage.value).toBe(stored(1))
  })

  test('outra aba salvou algo ilegível: mostra o erro e não mexe', async () => {
    const { session, storage } = await started()
    storage.value = '{quebrado'

    session.externalChange(localStored(storage.value))
    await settle()

    expect(session.getSnapshot()).toMatchObject({ status: 'invalid' })
    expect(storage.value).toBe('{quebrado')
  })

  test('com um editor aberto, avisa em vez de recarregar', async () => {
    const { session, storage } = await started()
    session.hold()
    storage.value = stored(7)

    session.externalChange(localStored(storage.value))
    await settle()

    expect(ready(session).saveState).toBe('conflict')
    expect(hp(session)).toBe(24)
    expect(storage.value).toBe(stored(7))
  })

  test('com o editor fechado, volta a recarregar sozinha', async () => {
    const { session, storage } = await started()
    const release = session.hold()
    release()
    storage.value = stored(7)

    session.externalChange(localStored(storage.value))

    expect(hp(session)).toBe(17)
  })

  test('segue travada enquanto houver algum aberto, e soltar duas vezes conta uma', async () => {
    const { session, storage } = await started()
    const releaseEditor = session.hold()
    const releaseDialog = session.hold()
    releaseDialog()
    releaseDialog()
    storage.value = stored(7)

    session.externalChange(localStored(storage.value))

    expect(ready(session).saveState).toBe('conflict')
    releaseEditor()
  })

  test('com um editor aberto, as mudanças daqui continuam sendo salvas', async () => {
    const { session, storage } = await started()
    session.hold()

    session.apply(hurt(4))
    await settle()

    expect(ready(session).saveState).toBe('saved')
    expect(storage.value).toBe(stored(4))
  })

  test('armazenamento limpo por fora: a ficha daqui fica e volta a ser salva na próxima mudança', async () => {
    const { session, storage } = await started(stored(4))
    storage.value = null

    session.externalChange(null)
    expect(hp(session)).toBe(20)
    session.apply(hurt(1))
    await settle()

    expect(ready(session).saveState).toBe('saved')
    // compara o conteúdo: a ficha que passou pelo schema grava as chaves em outra ordem
    expect(loadSheet(storage.value)).toEqual({ status: 'ok', sheet: damaged(5) })
  })
})

/** um armazenamento cujas respostas a pessoa que testa libera uma a uma */
async function openSlow(current: Stored | null = { raw: stored(0), version: 'r1' }) {
  const calls: { raw: string; known: string | null }[] = []
  const answers: ((result: StoreWrite) => void)[] = []
  // `gate` segura a resposta de uma leitura que já começou, que traz o que estava guardado quando ela começou
  const state = { current, gate: null as Promise<void> | null }
  const store: SheetStore = {
    read: async () => {
      const value = state.current
      if (state.gate) await state.gate
      return { ok: true, stored: value }
    },
    write: (raw, known) =>
      new Promise((resolve) => {
        calls.push({ raw, known })
        answers.push(resolve)
      }),
  }
  const session = createSheetSession({ store })
  await session.start()
  const answer = async (result: StoreWrite) => {
    answers.shift()?.(result)
    await vi.advanceTimersByTimeAsync(0)
  }
  return { session, calls, answer, state }
}

describe('gravação que demora, como a do banco', () => {
  test('envia um de cada vez: o seguinte sai depois da resposta, com a versão nova', async () => {
    const { session, calls, answer } = await openSlow()
    session.apply(hurt(1))
    await vi.advanceTimersByTimeAsync(801)
    expect(calls).toHaveLength(1)
    expect(calls[0]).toMatchObject({ known: 'r1' })

    session.apply(hurt(2))
    await vi.advanceTimersByTimeAsync(2000)
    expect(calls).toHaveLength(1)

    await answer({ status: 'saved', version: 'r2' })
    expect(calls).toHaveLength(2)
    expect(calls[1]).toMatchObject({ known: 'r2', raw: stored(3) })

    await answer({ status: 'saved', version: 'r3' })
    expect(ready(session).saveState).toBe('saved')
  })

  test('a resposta de um envio não marca como salvo o que mudou depois dele', async () => {
    const { session, calls, answer } = await openSlow()
    session.apply(hurt(1))
    await vi.advanceTimersByTimeAsync(801)

    session.apply(hurt(2))
    await answer({ status: 'saved', version: 'r2' })

    expect(ready(session).saveState).toBe('pending')
    expect(session.flush()).toBe(true)
    expect(calls).toHaveLength(2)
  })

  test('conflito devolvido na resposta vira aviso e a mudança daqui não se perde', async () => {
    const { session, answer } = await openSlow()
    session.apply(hurt(1))
    await vi.advanceTimersByTimeAsync(801)

    await answer({ status: 'conflict' })

    expect(ready(session).saveState).toBe('conflict')
    expect(hp(session)).toBe(23)
    expect(session.flush()).toBe(true)
  })

  test('uma gravação que lança vira erro e deixa tentar de novo', async () => {
    let failing = true
    const store: SheetStore = {
      read: async () => ({ ok: true, stored: { raw: stored(0), version: 'r1' } }),
      write: async (raw) => {
        if (failing) throw new Error('sem rede')
        return { status: 'saved', version: raw }
      },
    }
    const session = createSheetSession({ store })
    await session.start()

    session.apply(hurt(1))
    await settle()
    expect(ready(session).saveState).toBe('error')

    failing = false
    session.retry()
    await settle()
    expect(ready(session).saveState).toBe('saved')
  })

  test('a resposta de antes de trocar para a versão da outra aba é ignorada', async () => {
    const { session, calls, answer, state } = await openSlow()
    session.apply(hurt(1))
    await vi.advanceTimersByTimeAsync(801)

    state.current = { raw: stored(7), version: 'r9' }
    session.externalChange(state.current)
    expect(ready(session).saveState).toBe('conflict')
    await session.loadOther()
    expect(hp(session)).toBe(17)

    await answer({ status: 'saved', version: 'r2' })
    expect(hp(session)).toBe(17)
    expect(ready(session).saveState).toBe('saved')

    session.apply(hurt(1))
    await vi.advanceTimersByTimeAsync(801)
    expect(calls.at(-1)).toMatchObject({ known: 'r9' })
  })

  test('a versão conhecida é a do armazenamento, não o conteúdo', async () => {
    const { session } = await openSlow({ raw: stored(4), version: 'r5' })
    expect(hp(session)).toBe(20)

    session.externalChange({ raw: stored(7), version: 'r5' })
    expect(hp(session)).toBe(20)

    session.externalChange({ raw: stored(7), version: 'r6' })
    expect(hp(session)).toBe(17)
  })
})

describe('ficha que não abre', () => {
  const unused: SheetStore['write'] = async () => ({ status: 'error' })

  test('ler vazio deixa a ficha indisponível, em vez de mostrar um exemplo', async () => {
    const session = createSheetSession({ store: { read: async () => ({ ok: true, stored: null }), write: unused } })

    await session.start()

    expect(session.getSnapshot()).toEqual({ status: 'unavailable', reason: 'Esta ficha não existe mais.' })
  })

  test('falha de leitura deixa a ficha indisponível, e tentar de novo abre quando a conexão volta', async () => {
    let online = false
    const store: SheetStore = {
      read: async () => (online ? { ok: true, stored: { raw: stored(4), version: 'r1' } } : { ok: false }),
      write: unused,
    }
    const session = createSheetSession({ store })

    await session.start()
    expect(session.getSnapshot()).toMatchObject({ status: 'unavailable', reason: expect.stringContaining('conexão') })

    online = true
    await session.reload()
    expect(hp(session)).toBe(20)
    expect(ready(session).saveState).toBe('saved')
  })

  test('tentar de novo só vale para a ficha indisponível', async () => {
    const { session } = await started()
    const before = session.getSnapshot()

    await session.reload()

    expect(session.getSnapshot()).toBe(before)
  })

  test('a ficha guardada ilegível não é tocada: nada é escrito', async () => {
    const write = vi.fn(unused)
    const session = createSheetSession({
      store: { read: async () => ({ ok: true, stored: { raw: '{quebrado', version: 'r1' } }), write },
    })
    await session.start()

    expect(session.getSnapshot()).toMatchObject({ status: 'invalid' })
    expect(session.apply(hurt(1))).toBe(false)
    await settle()
    expect(write).not.toHaveBeenCalled()
  })
})

describe('leitura que cruza com uma gravação daqui', () => {
  const opened = async () => {
    const original = { raw: stored(0), version: 'r1' }
    const slow = await openSlow(original)
    return { ...slow, original }
  }

  /** a leitura sai antes da resposta do envio e só chega depois dela */
  async function crossing(slow: Awaited<ReturnType<typeof opened>>) {
    let release: () => void = () => {}
    slow.state.gate = new Promise<void>((resolve) => (release = resolve))
    const resync = slow.session.resync()
    return { finish: async () => { slow.state.gate = null; release(); await resync } }
  }

  test('a resposta antiga de uma leitura não desfaz a edição que acabou de ser salva', async () => {
    const slow = await opened()
    slow.session.apply(hurt(1))
    await vi.advanceTimersByTimeAsync(801)
    const read = await crossing(slow)

    await slow.answer({ status: 'saved', version: 'r2' })
    await read.finish()

    expect(hp(slow.session)).toBe(23)
    expect(ready(slow.session).saveState).toBe('saved')

    slow.session.apply(hurt(1))
    await vi.advanceTimersByTimeAsync(801)
    expect(slow.calls.at(-1)).toMatchObject({ known: 'r2' })
  })

  test('uma leitura que cruza com um envio ainda em andamento também é descartada', async () => {
    const slow = await opened()
    slow.session.apply(hurt(1))
    await vi.advanceTimersByTimeAsync(801)
    const read = await crossing(slow)

    await read.finish()

    expect(hp(slow.session)).toBe(23)
    expect(ready(slow.session).saveState).not.toBe('conflict')
  })

  test('sem envio por perto, a leitura continua valendo', async () => {
    const slow = await opened()
    slow.state.current = { raw: stored(7), version: 'r5' }

    await slow.session.resync()

    expect(hp(slow.session)).toBe(17)
  })
})

describe('gravar antes de sair', () => {
  test('espera a resposta e diz que não sobrou nada', async () => {
    const slow = await openSlow({ raw: stored(0), version: 'r1' })
    slow.session.apply(hurt(1))
    let done: boolean | undefined
    const leaving = slow.session.flushNow().then((value) => (done = value))

    await vi.advanceTimersByTimeAsync(0)
    expect(done).toBeUndefined()
    await slow.answer({ status: 'saved', version: 'r2' })
    await leaving

    expect(done).toBe(true)
  })

  test('sem conseguir gravar, diz que sobrou mudança', async () => {
    const slow = await openSlow({ raw: stored(0), version: 'r1' })
    slow.session.apply(hurt(1))
    const leaving = slow.session.flushNow()

    await slow.answer({ status: 'error' })

    expect(await leaving).toBe(false)
  })

  test('uma gravação já em andamento é esperada, e a mudança feita durante ela também', async () => {
    const slow = await openSlow({ raw: stored(0), version: 'r1' })
    slow.session.apply(hurt(1))
    await vi.advanceTimersByTimeAsync(801)
    slow.session.apply(hurt(2))
    const leaving = slow.session.flushNow()

    await slow.answer({ status: 'saved', version: 'r2' })
    await slow.answer({ status: 'saved', version: 'r3' })

    expect(await leaving).toBe(true)
    expect(slow.calls).toHaveLength(2)
  })

  test('sem mudança, não grava nada', async () => {
    const slow = await openSlow({ raw: stored(0), version: 'r1' })

    expect(await slow.session.flushNow()).toBe(true)
    expect(slow.calls).toHaveLength(0)
  })
})

describe('ficha apagada em outra aba', () => {
  const conflicted = async () => {
    const slow = await openSlow()
    slow.session.apply(hurt(1))
    await vi.advanceTimersByTimeAsync(801)
    slow.state.current = null
    await slow.answer({ status: 'conflict' })
    return slow
  }

  test('"usar a outra versão" leva ao aviso de que a ficha não existe mais, em vez de prender no conflito', async () => {
    const slow = await conflicted()
    expect(ready(slow.session).saveState).toBe('conflict')

    await slow.session.loadOther()

    expect(slow.session.getSnapshot()).toEqual({ status: 'unavailable', reason: 'Esta ficha não existe mais.' })
  })

  test('"manter a minha" também', async () => {
    const slow = await conflicted()

    await slow.session.keepMine()

    expect(slow.session.getSnapshot()).toMatchObject({ status: 'unavailable' })
    expect(slow.calls).toHaveLength(1)
  })
})
