import { describe, expect, test } from 'vitest'
import { redirectFor } from './access'

describe('acesso às rotas', () => {
  test('sem sessão, toda rota interna vai para o login', () => {
    expect(redirectFor('/', false)).toBe('/login')
    expect(redirectFor('/characters/abc', false)).toBe('/login')
  })

  test('sem sessão, o login é aberto', () => {
    expect(redirectFor('/login', false)).toBeNull()
  })

  test('com sessão, as rotas internas abrem e o login volta para a ficha', () => {
    expect(redirectFor('/', true)).toBeNull()
    expect(redirectFor('/characters/abc', true)).toBeNull()
    expect(redirectFor('/login', true)).toBe('/')
  })

  test('um caminho parecido com o login não é público', () => {
    expect(redirectFor('/login/outra', false)).toBe('/login')
    expect(redirectFor('/loginx', false)).toBe('/login')
  })
})
