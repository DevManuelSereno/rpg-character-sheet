'use client'

import { useState } from 'react'
import { browserSheetStore } from '../../services/browser-services'
import { SheetApp } from './sheet-app'

/** a ficha de um personagem do banco, lida e gravada pelo navegador (a RLS decide o que cada um vê) */
export function CharacterSheetApp({ id }: { id: string }) {
  const [store] = useState(() => browserSheetStore(id))
  return <SheetApp store={store} />
}
