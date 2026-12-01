'use client'

import { TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../../components/ui/button'
import { Panel } from '../../../../components/ui/panel'

export function InvalidSheet({ reason, onRestore }: { reason: string; onRestore: () => void }) {
  const [confirming, setConfirming] = useState(false)
  // o foco acompanha a troca de botões, mas não é puxado na primeira vez
  const [returning, setReturning] = useState(false)
  const focus = (node: HTMLButtonElement | null) => node?.focus()

  return (
    <main className="mx-auto max-w-xl p-6">
      <Panel title="A ficha salva não abriu">
        <div role="alert" className="flex gap-3 text-body">
          <TriangleAlert className="mt-1 size-4 shrink-0 text-damage" aria-hidden="true" />
          <p className="min-w-0 break-words">{reason}</p>
        </div>
        <p className="mt-3 text-data text-text-muted">
          Nada foi apagado: o conteúdo continua salvo neste navegador até você decidir.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {confirming ? (
            <>
              <p className="w-full text-data">Restaurar o exemplo apaga a ficha salva neste navegador.</p>
              <Button ref={focus} variant="primary" onClick={onRestore}>
                Apagar e restaurar
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setConfirming(false)
                  setReturning(true)
                }}
              >
                Manter
              </Button>
            </>
          ) : (
            <Button ref={returning ? focus : undefined} onClick={() => setConfirming(true)}>
              Restaurar o exemplo
            </Button>
          )}
        </div>
      </Panel>
    </main>
  )
}
