import type { ReactNode } from 'react'
import { Button } from './button'

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="text-label text-text-muted">{children}</p>
}

/** estado vazio de uma lista central: diz o que vai aparecer ali e chama para agir */
export function EmptyList({ children, action, onAction }: { children: ReactNode; action: string; onAction: () => void }) {
  return (
    <div className="flex flex-col items-start gap-2 p-4">
      <p className="text-data text-text-muted">{children}</p>
      <Button onClick={onAction}>{action}</Button>
    </div>
  )
}
