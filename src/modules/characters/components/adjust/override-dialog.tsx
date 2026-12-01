'use client'

import { useState } from 'react'
import type { Derived } from '../../calc/derived'
import { overrideToForm, readOverride } from '../../forms/adjustments'
import { AdjustDialog } from './adjust-dialog'
import { CalcList } from './calc-list'
import { OverrideFields } from './override-fields'

type Props = {
  title: string
  derived: Derived
  override: number | null
  format: (value: number) => string
  partNames?: Record<string, string>
  /** não toca na ficha: quem abriu guarda o valor no próprio rascunho */
  onApply: (override: number | null) => void
  onClose: () => void
}

/** o ajuste de um número que está dentro de um editor: o acerto ou a CD de um ataque */
export function OverrideDialog({ title, derived, override, format, partNames, onApply, onClose }: Props) {
  const [form, setForm] = useState(() => overrideToForm(override))
  const [errors, setErrors] = useState<Record<string, string>>({})

  function submit() {
    const found: Record<string, string> = {}
    const value = readOverride(form, override, 'override', found)
    if (found.override) return setErrors(found)
    onApply(value)
  }

  return (
    <AdjustDialog title={title} errors={errors} onApply={submit} onClose={onClose}>
      <CalcList derived={derived} format={format} partNames={partNames} />
      <OverrideFields
        value={form}
        calculated={derived.calculated}
        error={errors.override}
        onChange={(value) => {
          setForm(value)
          setErrors({})
        }}
      />
    </AdjustDialog>
  )
}
