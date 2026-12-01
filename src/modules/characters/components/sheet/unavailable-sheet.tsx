'use client'

import { TriangleAlert } from 'lucide-react'
import { Button } from '../../../../components/ui/button'
import { Panel } from '../../../../components/ui/panel'

export function UnavailableSheet({ reason, onRetry }: { reason: string; onRetry: () => void }) {
  return (
    <main className="mx-auto max-w-xl p-6">
      <Panel title="A ficha não abriu">
        <div role="alert" className="flex gap-3 text-body">
          <TriangleAlert className="mt-1 size-4 shrink-0 text-damage" aria-hidden="true" />
          <p className="min-w-0 break-words">{reason}</p>
        </div>
        <div className="mt-4">
          <Button autoFocus onClick={onRetry}>
            Tentar de novo
          </Button>
        </div>
      </Panel>
    </main>
  )
}
