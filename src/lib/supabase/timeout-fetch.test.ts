import { afterEach, describe, expect, test, vi } from 'vitest'
import { createFetchWithTimeout } from './timeout-fetch'

afterEach(() => {
  vi.unstubAllGlobals()
})

/** um `fetch` que nunca responde e só termina quando o pedido é cancelado */
const hanging = () =>
  vi.fn(
    (_input: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(init.signal?.reason))
      }),
  )

describe('pedido com tempo limite', () => {
  test('um pedido que não responde é cancelado depois do tempo', async () => {
    vi.stubGlobal('fetch', hanging())

    await expect(createFetchWithTimeout(20)('https://exemplo.test')).rejects.toMatchObject({ name: 'TimeoutError' })
  })

  test('uma resposta dentro do tempo passa como veio', async () => {
    const response = new Response('ok')
    vi.stubGlobal('fetch', vi.fn(async () => response))

    await expect(createFetchWithTimeout(1000)('https://exemplo.test')).resolves.toBe(response)
  })

  test('o cancelamento de quem chamou também vale', async () => {
    vi.stubGlobal('fetch', hanging())
    const caller = new AbortController()

    const pending = createFetchWithTimeout(10_000)('https://exemplo.test', { signal: caller.signal })
    caller.abort(new Error('cancelado por quem pediu'))

    await expect(pending).rejects.toThrow('cancelado por quem pediu')
  })

  test('repassa o resto das opções do pedido', async () => {
    const spy = vi.fn(async () => new Response('ok'))
    vi.stubGlobal('fetch', spy)

    await createFetchWithTimeout(1000)('https://exemplo.test', { method: 'PATCH', headers: { a: 'b' } })

    expect(spy).toHaveBeenCalledWith(
      'https://exemplo.test',
      expect.objectContaining({ method: 'PATCH', headers: { a: 'b' }, signal: expect.any(AbortSignal) }),
    )
  })
})
