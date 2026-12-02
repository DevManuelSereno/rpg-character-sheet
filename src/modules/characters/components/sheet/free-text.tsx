'use client'

import { useEffect, useId, useRef, useState } from 'react'

type Props = { title: string; placeholder: string; value: string; onChange: (text: string) => void }

/**
 * Um texto livre que grava a cada tecla. O texto mora aqui enquanto se digita (o cursor não pula quando a
 * ficha é regravada), e uma versão diferente da ficha, vinda de outra aba, substitui o que está na tela.
 */
export function FreeText({ title, placeholder, value, onChange }: Props) {
  const [text, setText] = useState(value)
  // o último texto que saiu daqui: o que volta igual a ele é a nossa própria gravação
  const sent = useRef(value)
  const id = useId()

  useEffect(() => {
    if (value === sent.current) return
    sent.current = value
    setText(value)
  }, [value])

  return (
    <section>
      <h2 className="min-h-12 border-b border-border-soft bg-surface-sunken px-4">
        <label htmlFor={id} className="flex min-h-12 items-center font-display text-short text-title">
          {title}
        </label>
      </h2>
      <textarea
        id={id}
        rows={3}
        value={text}
        placeholder={placeholder}
        onChange={(event) => {
          sent.current = event.target.value
          setText(event.target.value)
          onChange(event.target.value)
        }}
        className="block w-full resize-y border-y border-border-control bg-surface-raised px-4 py-3 text-data"
      />
    </section>
  )
}
