'use client'

import { useState } from 'react'
import { createClient } from '../../../../lib/supabase/client'
import { supabaseSheetStore } from '../../services/supabase-sheet-store'
import { SheetApp } from './sheet-app'

/** a ficha de um personagem do banco, lida e gravada pelo navegador (a RLS decide o que cada um vê) */
export function CharacterSheetApp({ id }: { id: string }) {
  const [store] = useState(() => supabaseSheetStore(createClient(), id))
  return <SheetApp store={store} />
}
