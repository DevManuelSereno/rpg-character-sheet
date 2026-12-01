import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { redirectFor } from './access'
import { readSupabaseConfig } from './config'

// Renova o token de acesso quando preciso, grava os cookies novos e manda para o login quem não tem sessão.
export const refreshSession = async (request: NextRequest) => {
  const { url, publishableKey } = readSupabaseConfig()
  let response = NextResponse.next({ request })

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, headers) => {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value)
        response = NextResponse.next({ request })
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options)
        // Cabeçalhos de cache impedem que a CDN guarde uma resposta com a sessão de outra pessoa.
        for (const [key, value] of Object.entries(headers)) response.headers.set(key, value)
      },
    },
  })

  // Entre criar o cliente e esta chamada não pode haver código: ela é que dispara a renovação.
  const { data } = await supabase.auth.getClaims()

  const target = redirectFor(request.nextUrl.pathname, Boolean(data?.claims))
  if (!target) return response

  const redirect = request.nextUrl.clone()
  redirect.pathname = target
  redirect.search = ''
  const redirected = NextResponse.redirect(redirect)
  // Se o token foi renovado ou apagado agora, o redirecionamento leva os mesmos cookies e cabeçalhos.
  for (const cookie of response.cookies.getAll()) redirected.cookies.set(cookie)
  response.headers.forEach((value, key) => {
    if (key === 'cache-control' || key === 'expires' || key === 'pragma') redirected.headers.set(key, value)
  })
  return redirected
}
