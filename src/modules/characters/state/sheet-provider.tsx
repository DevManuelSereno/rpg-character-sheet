'use client'

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { demoSheet } from '../fixtures/demo'
import { LOADING, createSheetSession, type SheetSession, type SheetSnapshot } from './sheet-session'
import { STORAGE_KEY } from './storage'

const SheetContext = createContext<{ session: SheetSession; snapshot: SheetSnapshot } | null>(null)

export function SheetProvider({ children }: { children: ReactNode }) {
  const [session] = useState(() => createSheetSession({ getStorage: () => window.localStorage, example: demoSheet }))
  // no servidor não há o que ler: sai o esqueleto, igual ao primeiro desenho no navegador
  const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot, () => LOADING)

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      // chave nula é o armazenamento inteiro limpo
      if (event.key === STORAGE_KEY || event.key === null) session.externalChange(event.newValue)
    }
    // quem volta da memória do navegador não recebeu os avisos do que mudou enquanto estava fora
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) session.resync()
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener('pagehide', session.flush)
    window.addEventListener('pageshow', onPageShow)
    session.start()

    return () => {
      window.removeEventListener('storage', onStorage)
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
