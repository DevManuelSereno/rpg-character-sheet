import { ArrowLeft, Copy, Settings, type LucideIcon } from 'lucide-react'

export function AppBar() {
  return (
    <header className="flex items-center gap-3 border-b border-border bg-surface px-6 py-2">
      <Soon icon={ArrowLeft} label="Personagens" />
      <span className="flex-1" />
      <Soon icon={Copy} label="Duplicar" />
      <Soon icon={Settings} label="Configurações da ficha" />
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
