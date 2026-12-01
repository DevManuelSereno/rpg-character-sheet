import type { NextRequest } from 'next/server'
import { refreshSession } from './lib/supabase/session'

export const proxy = (request: NextRequest) => refreshSession(request)

export const config = {
  // Fora arquivos estáticos e imagens: não têm sessão e o proxy só atrasaria.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2?)$).*)'],
}
