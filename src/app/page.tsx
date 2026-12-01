import { requireSession } from '../lib/supabase/require-session'
import { SheetApp } from '../modules/characters/components/sheet/sheet-app'

export default async function Page() {
  await requireSession()
  return <SheetApp />
}
