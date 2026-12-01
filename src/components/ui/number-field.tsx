'use client'

import { Minus, Plus } from 'lucide-react'
import { useId, useRef, useState } from 'react'

type Props = {
  label: string
  value: number
  min: number
  /** null = sem teto */
  max: number | null
  parse: (text: string) => number | null
  onChange: (value: number) => void
}

const STEP =
  'grid size-9 place-items-center border border-border-control bg-surface-raised text-text-muted transition hover:border-title hover:text-text aria-disabled:cursor-not-allowed aria-disabled:border-border aria-disabled:text-text-disabled'

// fora do componente para o React chamar só quando o campo aparece, sem puxar o foco a cada redesenho
function focusOnMount(node: HTMLInputElement | null) {
  node?.focus()
  node?.select()
}

/** −/+ param no limite; clicar no número vira campo: Enter confirma, Esc cancela */
export function NumberField({ label, value, min, max, parse, onChange }: Props) {
  const [draft, setDraft] = useState<string | null>(null)
  const [invalid, setInvalid] = useState(false)
  const errorId = useId()
  // ao sair pelo teclado o foco volta ao número; ao sair clicando fora, fica onde a pessoa clicou
  const refocus = useRef(false)
  // o campo some depois de Enter ou Esc, e o `blur` dessa saída não conta
  const closing = useRef(false)

  const atMin = value <= min
  const atMax = max !== null && value >= max

  function close(byKeyboard: boolean) {
    closing.current = true
    refocus.current = byKeyboard
    setDraft(null)
    setInvalid(false)
  }

  function commit(byKeyboard: boolean) {
    const next = parse(draft ?? '')
    if (next === null || next < min || (max !== null && next > max)) return setInvalid(true)
    close(byKeyboard)
    if (next !== value) onChange(next)
  }

  return (
    <span className="inline-flex flex-col">
      <span className="inline-flex items-center">
        {/* `aria-disabled` em vez de `disabled`: no limite o botão não perde o foco */}
        <button
          type="button"
          aria-label={`${label}: diminuir 1`}
          aria-disabled={atMin}
          onClick={() => !atMin && onChange(value - 1)}
          className={`${STEP} rounded-l-sm`}
        >
          <Minus className="size-4" aria-hidden="true" />
        </button>
        {draft === null ? (
          <button
            type="button"
            ref={(node) => {
              if (node && refocus.current) {
                refocus.current = false
                node.focus()
              }
            }}
            aria-label={`${label}: ${value}. Digitar`}
            onClick={() => {
              closing.current = false
              setDraft(String(value))
            }}
            className="h-9 min-w-16 border border-dashed border-transparent px-2 text-num-lg transition hover:border-border-control"
          >
            {value}
          </button>
        ) : (
          <input
            ref={focusOnMount}
            aria-label={label}
            aria-invalid={invalid}
            aria-describedby={invalid ? errorId : undefined}
            inputMode="numeric"
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value)
              setInvalid(false)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                commit(true)
              }
              if (event.key === 'Escape') close(true)
            }}
            onBlur={() => {
              if (!closing.current) commit(false)
            }}
            className="h-9 w-16 border border-title bg-surface-raised text-center text-num-md aria-invalid:border-damage"
          />
        )}
        <button
          type="button"
          aria-label={`${label}: aumentar 1`}
          aria-disabled={atMax}
          onClick={() => !atMax && onChange(value + 1)}
          className={`${STEP} rounded-r-sm`}
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </span>
      {invalid && (
        <span id={errorId} role="alert" className="mt-1 text-label text-damage">
          {max === null ? `Use um número inteiro a partir de ${min}.` : `Use um número de ${min} a ${max}.`}
        </span>
      )}
    </span>
  )
}
