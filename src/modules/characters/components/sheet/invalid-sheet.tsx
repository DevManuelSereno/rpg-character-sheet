import { TriangleAlert } from 'lucide-react'
import { Panel } from '../../../../components/ui/panel'

/** a ficha guardada não abre (campo inválido ou versão que este app não lê); nada é apagado nem restaurado */
export function InvalidSheet({ reason }: { reason: string }) {
  return (
    <main className="mx-auto max-w-xl p-6">
      <Panel title="A ficha guardada não abriu">
        <div role="alert" className="flex gap-3 text-body">
          <TriangleAlert className="mt-1 size-4 shrink-0 text-damage" aria-hidden="true" />
          <p className="min-w-0 break-words">{reason}</p>
        </div>
        <p className="mt-3 text-data text-text-muted">Nada foi apagado: o conteúdo continua guardado.</p>
      </Panel>
    </main>
  )
}
