import { describe, expect, test } from 'vitest'
import { loginErrorMessage, loginSchema } from './login'

describe('login', () => {
  test('aceita e-mail e senha preenchidos', () => {
    expect(loginSchema.safeParse({ email: 'a@b.com', password: 'x' }).success).toBe(true)
  })

  test('pede o e-mail e a senha com mensagem própria', () => {
    const result = loginSchema.safeParse({ email: 'sem-arroba', password: '' })

    expect(result.success).toBe(false)
    expect(result.error?.issues.map((issue) => issue.message)).toEqual(['Informe um e-mail válido.', 'Informe a senha.'])
  })

  test('credencial errada não diz se foi o e-mail ou a senha', () => {
    expect(loginErrorMessage({ code: 'invalid_credentials' })).toBe('E-mail ou senha incorretos.')
  })

  test('limite de tentativas e falha de rede têm mensagens diferentes', () => {
    expect(loginErrorMessage({ code: 'over_request_rate_limit' })).toMatch(/Muitas tentativas/)
    expect(loginErrorMessage({})).toMatch(/conexão/)
  })
})
