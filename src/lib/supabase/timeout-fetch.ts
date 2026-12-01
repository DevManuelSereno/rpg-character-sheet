export const REQUEST_TIMEOUT_MS = 15_000

/**
 * `fetch` que desiste de um pedido sem resposta. Sem isso, uma rede que cai no meio do envio deixa o salvamento em
 * "Salvando" até o navegador desistir sozinho, sem "Tentar de novo". Respeita o cancelamento de quem chamou.
 */
export const createFetchWithTimeout =
  (timeoutMs: number = REQUEST_TIMEOUT_MS) =>
  (input: RequestInfo | URL, init?: RequestInit) => {
    const timeout = AbortSignal.timeout(timeoutMs)
    const signal = init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout
    return fetch(input, { ...init, signal })
  }
