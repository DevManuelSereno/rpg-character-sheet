'use client'

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { LOADING, createSheetSession, type SheetSession, type SheetSnapshot } from './sheet-session'
import type { SheetStore } from './sheet-store'

const SheetContext = createContext<{ session: SheetSession; snapshot: SheetSnapshot } | null>(null)

/** a ficha de um personagem; `store` é onde ela mora e não muda durante a vida do provider */
export function SheetProvider({ store, children }: { store: SheetStore; children: ReactNode }) {
  const [session] = useState(() => createSheetSession({ store }))
  // no servidor não há o que ler: sai o esqueleto, igual ao primeiro desenho no navegador
  const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot, () => LOADING)

  useEffect(() => {
    // não há aviso de mudança vindo do banco: relê ao voltar para esta aba ou janela, onde outra pode ter salvo
    const onFocus = () => void session.resync()
    const onVisible = () => {
      if (document.visibilityState === 'visible') void session.resync()
    }
    // quem volta da memória do navegador não recebeu o que mudou enquanto estava fora
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) void session.resync()
    }
    window.addEventListener('focus', onFocus)
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('pagehide', session.flush)
    window.addEventListener('pageshow', onPageShow)
    void session.start()

    return () => {
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('pagehide', session.flush)
      window.removeEventListener('pageshow', onPageShow)
      session.flush()
      session.dispose()
    }
  }, [session])

  return <SheetContext value={{ session, snapshot }}>{children}</SheetContext>
}

export function useSheetSession() {
  const context = useContext(SheetContext)
  if (!context) throw new Error('Falta o SheetProvider')
  return context
}

/** a ficha aberta; só dentro da tela que aparece com ela pronta */
export function useSheet() {
  const { session, snapshot } = useSheetSession()
  if (snapshot.status !== 'ready') throw new Error('A ficha ainda não está aberta')
  return { sheet: snapshot.sheet, saveState: snapshot.saveState, apply: session.apply }
}
