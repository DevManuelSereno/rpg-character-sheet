import { describe, expect, test } from 'vitest'
import { demoSheet } from '../fixtures/demo'
import { createEmptySheet } from '../schema/factory'
import { characterService } from './character-service'
import { fakeSupabase } from './fake-supabase'
import { toRow } from './summary'

const row = (id: string, name: string, updatedAt: string) => ({
  id,
  revision: 1,
  updated_at: updatedAt,
  ...toRow(createEmptySheet({ name, className: 'Bardo', level: 4, species: 'Elfo' })),
})

describe('listar', () => {
  test('mostra o resumo, da edição mais recente para a mais antiga', async () => {
    const { client } = fakeSupabase([
      row('a', 'Antiga', '2026-01-01T00:00:00Z'),
      row('b', 'Nova', '2026-03-01T00:00:00Z'),
      row('c', 'Meio', '2026-02-01T00:00:00Z'),
    ])

    const result = await characterService(client).list()

    expect(result).toEqual({
      ok: true,
      value: [
        { id: 'b', name: 'Nova', level: 4, classes: 'Bardo', species: 'Elfo', updatedAt: '2026-03-01T00:00:00Z' },
        { id: 'c', name: 'Meio', level: 4, classes: 'Bardo', species: 'Elfo', updatedAt: '2026-02-01T00:00:00Z' },
        { id: 'a', name: 'Antiga', level: 4, classes: 'Bardo', species: 'Elfo', updatedAt: '2026-01-01T00:00:00Z' },
      ],
    })
  })

  test('sem personagens, a lista é vazia e não é erro', async () => {
    expect(await characterService(fakeSupabase().client).list()).toEqual({ ok: true, value: [] })
  })

  test('erro do banco vira falha', async () => {
    const { client, db } = fakeSupabase()
    db.error = 'sem rede'

    expect(await characterService(client).list()).toEqual({ ok: false })
  })
})

describe('criar', () => {
  test('grava a ficha com o resumo e devolve o id', async () => {
    const { client, db } = fakeSupabase()
    const sheet = createEmptySheet({ name: 'Bruna' })

    const result = await characterService(client).create(sheet)

    expect(result).toEqual({ ok: true, value: { id: 'id-1' } })
    expect(db.rows[0]).toMatchObject({ name: 'Bruna', level: 1, schema_version: 1, sheet_data: sheet })
  })

  test('erro do banco vira falha e não cria nada', async () => {
    const { client, db } = fakeSupabase()
    db.error = 'sem rede'

    expect(await characterService(client).create(demoSheet())).toEqual({ ok: false })
    expect(db.rows).toHaveLength(0)
  })
})

describe('duplicar', () => {
  test('cria uma ficha nova "Nome (cópia)" e deixa a original como está', async () => {
    const { client, db } = fakeSupabase()
    const created = await characterService(client).create(demoSheet())
    if (!created.ok) throw new Error('não criou')

    const result = await characterService(client).duplicate(created.value.id)

    expect(result.ok).toBe(true)
    expect(db.rows).toHaveLength(2)
    expect(db.rows[0]).toMatchObject({ name: 'Zumber', revision: 1 })
    expect(db.rows[1]).toMatchObject({ name: 'Zumber (cópia)', revision: 1, level: 3 })
    expect(db.rows[1]?.id).not.toBe(db.rows[0]?.id)
  })

  test('personagem que não existe não duplica', async () => {
    const { client, db } = fakeSupabase()

    expect(await characterService(client).duplicate('nao-existe')).toEqual({ ok: false })
    expect(db.rows).toHaveLength(0)
  })

  test('ficha ilegível não duplica', async () => {
    const { client, db } = fakeSupabase([{ id: 'x', revision: 1, sheet_data: { quebrado: true } }])

    expect(await characterService(client).duplicate('x')).toEqual({ ok: false })
    expect(db.rows).toHaveLength(1)
  })
})

describe('excluir', () => {
  test('apaga só o personagem escolhido', async () => {
    const { client, db } = fakeSupabase([row('a', 'Um', '2026-01-01T00:00:00Z'), row('b', 'Dois', '2026-01-02T00:00:00Z')])

    expect(await characterService(client).remove('a')).toEqual({ ok: true, value: null })
    expect(db.rows.map((item) => item.id)).toEqual(['b'])
  })

  test('apagar o que já não existe também dá certo', async () => {
    expect(await characterService(fakeSupabase().client).remove('x')).toEqual({ ok: true, value: null })
  })

  test('erro do banco vira falha', async () => {
    const { client, db } = fakeSupabase([row('a', 'Um', '2026-01-01T00:00:00Z')])
    db.error = 'sem rede'

    expect(await characterService(client).remove('a')).toEqual({ ok: false })
  })
})

describe('existe', () => {
  test('diz se o personagem existe', async () => {
    const { client } = fakeSupabase([row('a', 'Um', '2026-01-01T00:00:00Z')])

    expect(await characterService(client).exists('a')).toEqual({ ok: true, value: true })
    expect(await characterService(client).exists('b')).toEqual({ ok: true, value: false })
  })

  test('erro do banco vira falha, e não "não existe"', async () => {
    const { client, db } = fakeSupabase([row('a', 'Um', '2026-01-01T00:00:00Z')])
    db.error = 'sem rede'

    expect(await characterService(client).exists('a')).toEqual({ ok: false })
  })
})
