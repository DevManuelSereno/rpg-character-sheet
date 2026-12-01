import { Check, CircleDot, LoaderCircle, TriangleAlert, X, type LucideIcon } from 'lucide-react'
import { Button } from './button'

type State = 'saved' | 'pending' | 'saving' | 'error' | 'conflict'

const STATES: Record<State, { icon: LucideIcon; text: string; color: string; spin?: boolean }> = {
  saved: { icon: Check, text: 'Salvo', color: 'text-save-ok' },
  pending: { icon: CircleDot, text: 'Alterações pendentes', color: 'text-save-pending' },
  saving: { icon: LoaderCircle, text: 'Salvando…', color: 'text-save-saving', spin: true },
  error: { icon: X, text: 'Não foi possível salvar.', color: 'text-save-error' },
  conflict: { icon: TriangleAlert, text: 'A ficha foi salva em outra aba.', color: 'text-save-pending' },
}

type Props = {
  state: State
  useOtherLabel: string
  onRetry: () => void
  onUseOther: () => void
  onKeepMine: () => void
}

/** preso ao canto, porque o cabeçalho rola e o estado precisa continuar à vista */
export function SaveIndicator({ state, useOtherLabel, onRetry, onUseOther, onKeepMine }: Props) {
  const { icon: Icon, text, color, spin } = STATES[state]

  return (
    <div className="fixed right-4 bottom-4 z-10 flex max-w-[calc(100vw-32px)] flex-wrap items-center gap-2 rounded-md border border-border bg-surface-raised px-3 py-1.5 text-label shadow-panel">
      <p role="status" className={`flex min-h-7 items-center gap-2 ${color}`}>
        <Icon className={`size-4 ${spin ? 'animate-spin motion-reduce:animate-none' : ''}`} aria-hidden="true" />
        {text}
      </p>
      {state === 'error' && <Button onClick={onRetry}>Tentar de novo</Button>}
      {state === 'conflict' && (
        <>
          <Button onClick={onUseOther}>{useOtherLabel}</Button>
          <Button onClick={onKeepMine}>Manter a minha</Button>
        </>
      )}
    </div>
  )
}
