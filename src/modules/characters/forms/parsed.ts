/** o resultado de ler um formulário: o valor, ou uma mensagem por campo, na ordem da tela */
export type Parsed<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> }

export const parsed = <T>(errors: Record<string, string>, value: () => T): Parsed<T> =>
  Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, value: value() }

export const NAME_REQUIRED = 'Dê um nome para salvar.'
