import { createClient } from '../../../lib/supabase/client'
import { characterService } from './character-service'
import { supabaseSheetStore } from './supabase-sheet-store'

// Os componentes de cliente pegam os serviços daqui e não sabem qual banco há por trás.
export const browserCharacterService = () => characterService(createClient())

export const browserSheetStore = (id: string) => supabaseSheetStore(createClient(), id)
