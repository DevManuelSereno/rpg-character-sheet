import { describe, expect, test } from 'vitest'
import { CLOSED_EDITOR, editorReducer } from './editor-slot'

const clean = { key: 'a', dirty: false, blocked: false }
const dirty = { key: 'a', dirty: true, blocked: false }

describe('um editor por vez', () => {
  test('abre quando não há outro', () => {
    expect(editorReducer(CLOSED_EDITOR, { type: 'open', key: 'a' })).toEqual(clean)
  })

  test('sem alteração, abrir outro troca de editor', () => {
    expect(editorReducer(clean, { type: 'open', key: 'b' })).toEqual({ key: 'b', dirty: false, blocked: false })
  })

  test('com alteração, abrir outro avisa e mantém o atual', () => {
    expect(editorReducer(dirty, { type: 'open', key: 'b' })).toEqual({ key: 'a', dirty: true, blocked: true })
  })

  test('abrir o que já está aberto não perde a alteração', () => {
    expect(editorReducer(dirty, { type: 'open', key: 'a' })).toBe(dirty)
  })

  test('mexer marca a alteração e tira o aviso', () => {
    expect(editorReducer({ ...dirty, blocked: true }, { type: 'change' })).toEqual(dirty)
    expect(editorReducer(clean, { type: 'change' })).toEqual(dirty)
  })

  test('mudar de tela fecha o editor sem alteração e é barrado com alteração', () => {
    expect(editorReducer(clean, { type: 'leave' })).toEqual(CLOSED_EDITOR)
    expect(editorReducer(dirty, { type: 'leave' })).toEqual({ ...dirty, blocked: true })
  })

  test('cada tentativa barrada é um estado novo, para o aviso reagir de novo', () => {
    const blocked = editorReducer(dirty, { type: 'leave' })

    expect(editorReducer(blocked, { type: 'leave' })).not.toBe(blocked)
  })

  test('salvar ou cancelar fecha mesmo com alteração', () => {
    expect(editorReducer(dirty, { type: 'close' })).toEqual(CLOSED_EDITOR)
  })

  test('mexer sem editor aberto não faz nada', () => {
    expect(editorReducer(CLOSED_EDITOR, { type: 'change' })).toBe(CLOSED_EDITOR)
  })
})
