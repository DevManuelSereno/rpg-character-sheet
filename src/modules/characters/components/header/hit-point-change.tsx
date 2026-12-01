'use client'

import { useId, useRef, useState } from 'react'
import { Button } from '../../../../components/ui/button'
import { applyDamage, applyHealing, setTemporaryHp } from '../../actions/hit-points'
import { parseAmount } from '../../forms/numbers'
import type { CharacterSheet } from '../../schema/sheet'
import { useSheet } from '../../state/sheet-provider'

/** um valor só para dano, cura e temporários */
export function HitPointChange() {
  const { apply } = useSheet()
  const [text, setText] = useState('')
  const [invalid, setInvalid] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const inputId = useId()
  const errorId = useId()

  function change(action: (sheet: CharacterSheet, amount: number) => CharacterSheet) {
    const amount = parseAmount(text)
    if (amount === null) {
      setInvalid(true)
      input.current?.focus()
      return
    }
    apply((sheet) => action(sheet, amount))
    // limpa para um segundo clique não repetir o valor sem querer
    setText('')
    setInvalid(false)
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={inputId} className="text-label text-text-muted">
          Valor
        </label>
        <input
          ref={input}
          id={inputId}
          inputMode="numeric"
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setInvalid(false)
          }}
          aria-invalid={invalid}
          aria-describedby={invalid ? errorId : undefined}
          className="h-9 w-16 rounded-sm border border-border-control bg-surface-raised text-center text-data aria-invalid:border-damage"
        />
        <Button className="text-damage" onClick={() => change(applyDamage)}>
          Dano
        </Button>
        <Button className="text-heal" onClick={() => change(applyHealing)}>
          Cura
        </Button>
        <Button className="text-hp-temp" onClick={() => change(setTemporaryHp)}>
          Definir temp.
        </Button>
      </div>
      {invalid && (
        <p id={errorId} role="alert" className="mt-1 text-label text-damage">
          Use um número inteiro a partir de 0.
        </p>
      )}
    </div>
  )
}
