import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { applyDamage } from '../actions/hit-points'
import { demoSheet } from '../fixtures/demo'
import { createSheetSession } from '../state/sheet-session'
import { loadSheet, serializeSheet } from '../state/storage'
import { fakeSupabase } from './fake-supabase'
import { supabaseSheetStore } from './supabase-sheet-store'
import { toRow } from './summary'

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const sheet = demoSheet()
const row = (overrides: Record<string, unknown> = {}) => ({ id: 'c1', revision: 1, ...toRow(sheet), ...overrides })

/** o JSONB do Postgres devolve as chaves em outra ordem, em todos os níveis */
const reordered = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(reordered)
  if (typeof value !== 'object' || value === null) return value
  return Object.fromEntries(Object.entries(value).reverse().map(([key, inner]) => [key, reordered(inner)]))
}

describe('ler do banco', () => {
  test('devolve a ficha no formato da sessão e a revisão como versão', async () => {
    const { client } = fakeSupabase([row({ revision: 7, sheet_data: reordered(sheet) })])

    const read = await supabaseSheetStore(client, 'c1').read()

    // a mesma ordem das chaves que a sessão tem depois de abrir a ficha
    const opened = loadSheet(serializeSheet(sheet))
    if (opened.status !== 'ok') throw new Error('a ficha de exemplo deveria abrir')
    expect(read).toEqual({ ok: true, stored: { raw: serializeSheet(opened.sheet), version: '7' } })
  })

  test('personagem que não existe (ou que a RLS esconde) lê vazio', async () => {
    const { client } = fakeSupabase([row()])

    expect(await supabaseSheetStore(client, 'outro').read()).toEqual({ ok: true, stored: null })
  })

  test('erro do banco vira ok: false', async () => {
    const { client, db } = fakeSupabase([row()])
    db.error = 'sem rede'

    expect(await supabaseSheetStore(client, 'c1').read()).toEqual({ ok: false })
  })

  test('conteúdo que não é uma ficha chega como está, para a sessão mostrar o erro', async () => {
    const { client } = fakeSupabase([row({ sheet_data: { quebrado: true } })])

    expect(await supabaseSheetStore(client, 'c1').read()).toMatchObject({
      ok: true,
      stored: { raw: '{"quebrado":true}' },
    })
  })
})

describe('gravar no banco', () => {
  const damaged = applyDamage(sheet, 4)

  test('grava com a revisão conhecida, atualiza o resumo e devolve a revisão nova', async () => {
    const { client, db } = fakeSupabase([row({ revision: 3, name: 'antigo' })])

    const result = await supabaseSheetStore(client, 'c1').write(serializeSheet(damaged), '3')

    expect(result).toEqual({ status: 'saved', version: '4' })
    expect(db.rows[0]).toMatchObject({ revision: 4, name: 'Zumber', level: 3, sheet_data: damaged })
  })

  test('com a revisão de outra aba no meio, é conflito e nada é gravado', async () => {
    const { client, db } = fakeSupabase([row({ revision: 5 })])

    const result = await supabaseSheetStore(client, 'c1').write(serializeSheet(damaged), '3')

    expect(result).toEqual({ status: 'conflict' })
    expect(db.rows[0]).toMatchObject({ revision: 5, sheet_data: sheet })
  })

  test('sem versão conhecida, é conflito', async () => {
    const { client, db } = fakeSupabase([row()])

    expect(await supabaseSheetStore(client, 'c1').write(serializeSheet(damaged), null)).toEqual({ status: 'conflict' })
    expect(db.rows[0]).toMatchObject({ revision: 1 })
  })

  test('personagem apagado em outra aba é conflito', async () => {
    const { client } = fakeSupabase([])

    expect(await supabaseSheetStore(client, 'c1').write(serializeSheet(damaged), '1')).toEqual({ status: 'conflict' })
  })

  test('erro do banco é erro, e o que não é ficha também', async () => {
    const { client, db } = fakeSupabase([row()])
    const store = supabaseSheetStore(client, 'c1')

    expect(await store.write('{"nao":"e ficha"}', '1')).toEqual({ status: 'error' })
    expect(await store.write('{quebrado', '1')).toEqual({ status: 'error' })
    db.error = 'sem rede'
    expect(await store.write(serializeSheet(damaged), '1')).toEqual({ status: 'error' })
  })
})

describe('a sessão sobre o banco', () => {
  const open = async (db: ReturnType<typeof fakeSupabase>['client']) => {
    const session = createSheetSession({ store: supabaseSheetStore(db, 'c1') })
    await session.start()
    return session
  }
  const state = (session: Awaited<ReturnType<typeof open>>) => {
    const snapshot = session.getSnapshot()
    if (snapshot.status !== 'ready') throw new Error(snapshot.status)
    return snapshot
  }

  test('editar grava e a revisão sobe; abrir de novo mostra a edição', async () => {
    const { client, db } = fakeSupabase([row({ sheet_data: reordered(sheet) })])
    const first = await open(client)

    first.apply((current) => applyDamage(current, 4))
    await vi.runAllTimersAsync()

    expect(state(first).saveState).toBe('saved')
    expect(db.rows[0]).toMatchObject({ revision: 2 })
    expect(state(await open(client)).sheet.combat.hp.current).toBe(20)
  })

  test('duas abas: a que grava depois, com a revisão antiga, não sobrescreve a mais nova', async () => {
    const { client, db } = fakeSupabase([row()])
    const a = await open(client)
    const b = await open(client)

    a.apply((current) => applyDamage(current, 4))
    await vi.runAllTimersAsync()
    b.apply((current) => applyDamage(current, 1))
    await vi.runAllTimersAsync()

    expect(state(a).saveState).toBe('saved')
    expect(state(b).saveState).toBe('conflict')
    expect(db.rows[0]).toMatchObject({ revision: 2 })
    expect(db.rows[0]?.sheet_data).toEqual(applyDamage(sheet, 4))
  })

  test('na aba em conflito, "usar a outra versão" traz a mais nova', async () => {
    const { client } = fakeSupabase([row()])
    const a = await open(client)
    const b = await open(client)
    a.apply((current) => applyDamage(current, 4))
    await vi.runAllTimersAsync()
    b.apply((current) => applyDamage(current, 1))
    await vi.runAllTimersAsync()

    await b.loadOther()

    expect(state(b)).toMatchObject({ saveState: 'saved' })
    expect(state(b).sheet.combat.hp.current).toBe(20)
  })
})
