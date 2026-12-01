'use client'

import { TriangleAlert } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { Button } from '../../../../components/ui/button'
import { SelectField, TextField } from '../../../../components/ui/field'
import { firstInvalid, parseNewCharacter, type FieldErrors } from '../../dashboard/new-character'
import { ABILITY_LABELS, RULES_LABELS } from '../../labels'
import { ABILITIES } from '../../schema/common'
import { createEmptySheet } from '../../schema/factory'
import { browserCharacterService } from '../../services/browser-services'

const RULES_OPTIONS = (['2024', '2014', 'custom'] as const).map((rules) => [rules, RULES_LABELS[rules]] as const)

export function NewCharacterForm() {
  const router = useRouter()
  const [errors, setErrors] = useState<FieldErrors>({})
  const [failure, setFailure] = useState('')
  const [creating, setCreating] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(
      [...new FormData(form)].filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
    )

    const parsed = parseNewCharacter(values)
    if (!parsed.ok) {
      setErrors(parsed.errors)
      setFailure('')
      const first = firstInvalid(parsed.errors)
      const field = first && form.elements.namedItem(first)
      if (field instanceof HTMLElement) field.focus()
      return
    }

    setErrors({})
    setFailure('')
    setCreating(true)
    const created = await browserCharacterService().create(createEmptySheet(parsed.input))
    if (!created.ok) {
      setCreating(false)
      setFailure('Não foi possível criar o personagem. Confira a conexão e tente de novo.')
      return
    }
    router.push(`/characters/${created.value.id}`)
  }

  return (
    <form onSubmit={submit} noValidate className="mt-4 flex flex-col gap-4">
      <p className="text-label text-text-muted">Só é criado ao clicar em Criar ficha.</p>
      <div role="alert">
        {failure && (
          <p className="flex items-start gap-2 rounded-sm border border-damage bg-surface-raised px-3 py-2 text-data text-damage">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {failure}
          </p>
        )}
      </div>

      <TextField label="Nome" name="name" autoComplete="off" autoFocus error={errors.name} />
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField label="Classe" name="className" autoComplete="off" error={errors.className} />
        <TextField label="Nível" name="level" defaultValue="1" inputMode="numeric" error={errors.level} />
        <SelectField label="Regras" name="rules" defaultValue="2024" options={RULES_OPTIONS} error={errors.rules} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Espécie" name="species" autoComplete="off" error={errors.species} />
        <TextField label="Antecedente" name="background" autoComplete="off" error={errors.background} />
      </div>

      <fieldset className="rounded-sm border border-border p-3">
        <legend className="px-1 text-label text-text-muted">Atributos</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {ABILITIES.map((ability) => (
            <TextField
              key={ability}
              label={ABILITY_LABELS[ability].name}
              name={ability}
              defaultValue="10"
              inputMode="numeric"
              error={errors[ability]}
            />
          ))}
        </div>
      </fieldset>

      <div className="flex justify-end gap-2">
        <Button onClick={() => router.push('/')} disabled={creating}>
          Cancelar
        </Button>
        <Button type="submit" variant="primary" disabled={creating}>
          {creating ? 'Criando…' : 'Criar ficha'}
        </Button>
      </div>
    </form>
  )
}
