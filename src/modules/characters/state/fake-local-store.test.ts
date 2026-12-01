import { describe, expect, test } from 'vitest'
import { fakeStorage } from './fake-storage'
import { localSheetStore, localStored } from './fake-local-store'

describe('armazenamento do navegador como SheetStore', () => {
  test('lê o conteúdo e usa ele mesmo como versão', async () => {
    const store = localSheetStore(() => fakeStorage('abc'))

    expect(await store.read()).toEqual({ ok: true, stored: { raw: 'abc', version: 'abc' } })
  })

  test('sem nada salvo, lê vazio', async () => {
    expect(await localSheetStore(() => fakeStorage()).read()).toEqual({ ok: true, stored: null })
    expect(localStored(null)).toBeNull()
  })

  test('armazenamento bloqueado vira ok: false, sem lançar', async () => {
    const storage = fakeStorage('abc')
    storage.blocked = true

    expect(await localSheetStore(() => storage).read()).toEqual({ ok: false })
  })

  test('grava e devolve a nova versão', async () => {
    const storage = fakeStorage('antigo')

    expect(await localSheetStore(() => storage).write('novo', 'antigo')).toEqual({ status: 'saved', version: 'novo' })
    expect(storage.value).toBe('novo')
  })

  test('não grava por cima do que outra aba salvou', async () => {
    const storage = fakeStorage('de outra aba')

    expect(await localSheetStore(() => storage).write('novo', 'antigo')).toEqual({ status: 'conflict' })
    expect(storage.value).toBe('de outra aba')
  })

  test('armazenamento cheio é erro', async () => {
    const storage = fakeStorage('antigo')
    storage.full = true

    expect(await localSheetStore(() => storage).write('novo', 'antigo')).toEqual({ status: 'error' })
  })
})
