import { describe, expect, test } from 'vitest'
import { demoSheet } from '../fixtures/demo'
import { fakeStorage } from './fake-storage'
import { readStored, writeStored } from './fake-local-store'
import { loadSheet, serializeSheet } from './storage'

describe('leitura da ficha salva', () => {
  test('sem nada salvo é vazio', () => {
    expect(loadSheet(null)).toEqual({ status: 'empty' })
  })

  test('o que foi escrito volta igual', () => {
    expect(loadSheet(serializeSheet(demoSheet()))).toEqual({ status: 'ok', sheet: demoSheet() })
  })

  test.each(['{"schemaVersion":1', 'null', '[]', '"ficha"', ''])('recusa o conteúdo %j', (raw) => {
    expect(loadSheet(raw)).toMatchObject({ status: 'invalid', reason: expect.stringMatching(/\S/) })
  })

  test('recusa outra versão da ficha e diz qual é', () => {
    const raw = JSON.stringify({ ...demoSheet(), schemaVersion: 2 })

    expect(loadSheet(raw)).toMatchObject({ status: 'invalid', reason: expect.stringContaining('versão 2') })
  })

  test('recusa ficha com campo inválido e aponta o campo', () => {
    const sheet = demoSheet()
    sheet.combat.hp.current = -1

    expect(loadSheet(JSON.stringify(sheet))).toMatchObject({
      status: 'invalid',
      reason: expect.stringContaining('combat.hp.current'),
    })
  })
})

describe('acesso ao armazenamento', () => {
  const blocked = () => {
    throw new Error('SecurityError')
  }

  test('lê o que está salvo', () => {
    expect(readStored(() => fakeStorage('abc'))).toEqual({ ok: true, raw: 'abc' })
  })

  test('armazenamento bloqueado não derruba a leitura nem a escrita', () => {
    expect(readStored(blocked)).toEqual({ ok: false })
    expect(writeStored(blocked, 'novo', null)).toBe('error')
  })

  test('escreve quando o salvo é o que esta aba conhece', () => {
    const storage = fakeStorage('antigo')

    expect(writeStored(() => storage, 'novo', 'antigo')).toBe('saved')
    expect(storage.value).toBe('novo')
  })

  test('não escreve por cima do que outra aba salvou', () => {
    const storage = fakeStorage('de outra aba')

    expect(writeStored(() => storage, 'novo', 'antigo')).toBe('conflict')
    expect(storage.value).toBe('de outra aba')
  })

  test('sem conflito quando o salvo já é o que se quer escrever', () => {
    expect(writeStored(() => fakeStorage('novo'), 'novo', 'antigo')).toBe('saved')
  })

  test('armazenamento cheio é erro e mantém o conteúdo', () => {
    const storage = fakeStorage('antigo')
    storage.full = true

    expect(writeStored(() => storage, 'novo', 'antigo')).toBe('error')
    expect(storage.value).toBe('antigo')
  })
})
