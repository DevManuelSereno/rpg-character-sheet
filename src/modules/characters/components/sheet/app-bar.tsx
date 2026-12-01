import { Copy, Settings, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '../../../../components/ui/button'
import { BackToList } from './back-to-list'
import { SheetLogoutButton } from './sheet-logout-button'

/** sem `settings`, o botão aparece desligado: é o caso de quando a ficha ainda está carregando */
export function AppBar({ settings }: { settings?: ReactNode }) {
  return (
    <header className="flex items-center gap-3 border-b border-border bg-surface px-6 py-2">
      <BackToList />
      <span className="flex-1" />
      <Soon icon={Copy} label="Duplicar" />
      {settings ?? (
        <Button variant="ghost" disabled>
          <Settings className="size-4" aria-hidden="true" />
          Configurações da ficha
        </Button>
      )}
      <SheetLogoutButton />
    </header>
  )
}

/** lugar de um controle que ainda não existe */
function Soon({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <button type="button" disabled className="flex h-9 items-center gap-2 px-2 text-data text-text-disabled">
      <Icon className="size-4" aria-hidden="true" />
      {label}
      <span className="rounded-full border border-border px-2 text-caption">em breve</span>
    </button>
  )
}
