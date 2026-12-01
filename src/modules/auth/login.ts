import { z } from 'zod'

export const loginSchema = z.object({
  email: z.email('Informe um e-mail válido.'),
  password: z.string().min(1, 'Informe a senha.'),
})

/** a mensagem nunca diz se foi o e-mail ou a senha */
export const loginErrorMessage = (error: { code?: string }) => {
  switch (error.code) {
    case 'invalid_credentials':
      return 'E-mail ou senha incorretos.'
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'Muitas tentativas. Espere um pouco e tente de novo.'
    default:
      return 'Não foi possível entrar. Confira a conexão e tente de novo.'
  }
}
