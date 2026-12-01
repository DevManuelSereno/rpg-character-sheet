'use client'

import { Plus } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { IconButton } from './icon-button'

type Props = {
  id: string
  label: string
  placeholder?: string
  /** id de um `<datalist>` com sugestões */
  suggestions?: string
  autoFocus?: boolean
  /** devolve a mensagem de erro, ou null quando entrou */
  onAdd: (text: string) => string | null
}

/**
 * O campo que acrescenta uma etiqueta: Enter, o botão ou sair do campo, para nada digitado se perder.
 * Um texto recusado marca o campo com `data-refused` na hora, antes do redesenho: quem fecha o painel vê.
 */
export function TagAdder({ id, label, placeholder, suggestions, autoFocus, onAdd }: Props) {
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const errorId = useId()
  const input = useRef<HTMLInputElement>(null)
  // o valor atual fora do estado, porque o `blur` pode vir antes do redesenho
  const typed = useRef('')

  useEffect(() => {
    if (autoFocus) input.current?.focus()
  }, [autoFocus])

  function change(value: string) {
    typed.current = value
    delete input.current?.dataset.refused
    setText(value)
    setError(null)
  }

  function commit() {
    if (!typed.current.trim()) return
    const refused = onAdd(typed.current)
    if (!refused) return change('')
    if (input.current) input.current.dataset.refused = ''
    setError(refused)
  }

  return (
    <form
      noValidate
      className="mt-2"
      onSubmit={(event) => {
        event.preventDefault()
        commit()
      }}
    >
      <div className="flex gap-1">
        <input
          id={id}
          ref={input}
          aria-label={label}
          aria-invalid={error !== null}
          aria-describedby={error ? errorId : undefined}
          placeholder={placeholder}
          list={suggestions}
          value={text}
          onChange={(event) => change(event.target.value)}
          // Esc desiste do que estava digitado
          onKeyDown={(event) => {
            if (event.key === 'Escape') change('')
          }}
          onBlur={commit}
          className="h-8 min-w-0 flex-1 rounded-sm border border-border-control bg-surface-raised px-2 text-label aria-invalid:border-damage"
        />
        <IconButton type="submit" aria-label={`Incluir: ${label}`}>
          <Plus className="size-4" aria-hidden="true" />
        </IconButton>
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-label text-damage">
          {error}
        </p>
      )}
    </form>
  )
}
