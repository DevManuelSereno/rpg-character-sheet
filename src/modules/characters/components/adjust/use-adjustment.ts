import { useState } from 'react'
import type { CharacterSheet } from '../../schema/sheet'
import { useSheet } from '../../state/sheet-provider'

type Read = { errors: Record<string, string> }

/**
 * O estado de um ajuste: o formulário, a leitura dele agora (para a prévia) e o aplicar, que só passa sem erro.
 */
export function useAdjustment<Form, Result extends Read>(options: {
  initial: () => Form
  read: (form: Form) => Result
  save: (sheet: CharacterSheet, result: Result, form: Form) => CharacterSheet
  onClose: () => void
}) {
  const { apply } = useSheet()
  const [form, setForm] = useState(options.initial)
  // o erro só aparece ao aplicar
  const [errors, setErrors] = useState<Record<string, string>>({})
  const result = options.read(form)

  return {
    form,
    errors,
    result,
    set<K extends keyof Form>(field: K, value: Form[K]) {
      setForm((current) => ({ ...current, [field]: value }))
      setErrors({})
    },
    submit() {
      if (Object.keys(result.errors).length > 0) return setErrors(result.errors)
      if (apply((sheet) => options.save(sheet, result, form))) options.onClose()
    },
  }
}
