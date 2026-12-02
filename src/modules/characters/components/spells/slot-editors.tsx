'use client'

import { useState } from 'react'
import { SelectField, TextField } from '../../../../components/ui/field'
import { InlineEditor } from '../../../../components/ui/inline-editor'
import { setPact, setSlotTotal } from '../../actions/spells'
import { parseAmount } from '../../forms/numbers'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'
import { levelName } from './spell-editor'

const BAD_TOTAL = 'Use um número de 0 a 9.'
const parseTotal = (text: string) => {
  const value = parseAmount(text)
  return value !== null && value <= 9 ? value : null
}

type Props = { onDone: (focusId: string) => void }

/** muda o total de espaços de um círculo, digitado à mão */
export function SlotTotalEditor({ level, onDone }: Props & { level: number }) {
  const { sheet, apply } = useSheet()
  const editor = useEditor()
  const [text, setText] = useState(String(sheet.spellcasting.slots[String(level) as '1'].total))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const pencil = `edit-slots-${level}`

  function submit() {
    const total = parseTotal(text)
    if (total === null) return setErrors({ total: BAD_TOTAL })
    if (apply((current) => setSlotTotal(current, level, total))) onDone(pencil)
  }

  return (
    <InlineEditor
      label={`Espaços de ${levelName(level)}`}
      isDraft={false}
      blocked={editor.slot.blocked ? editor.slot : null}
      errors={errors}
      onChange={editor.change}
      onSubmit={submit}
      onCancel={() => onDone(pencil)}
    >
      <TextField
        label="Total de espaços"
        inputMode="numeric"
        value={text}
        error={errors.total}
        onChange={(e) => {
          setText(e.target.value)
          setErrors({})
        }}
      />
    </InlineEditor>
  )
}

const PACT_LEVELS = Array.from({ length: 9 }, (_, index) => [String(index + 1), `${index + 1}º círculo`] as const)

/** os espaços de pacto: separados dos demais e recuperados no descanso curto */
export function PactEditor({ onDone }: Props) {
  const { sheet, apply } = useSheet()
  const editor = useEditor()
  const { pact } = sheet.spellcasting
  const [level, setLevel] = useState(String(pact?.level ?? 1))
  const [total, setTotal] = useState(String(pact?.total ?? 1))
  const [errors, setErrors] = useState<Record<string, string>>({})

  function submit() {
    const value = parseTotal(total)
    if (value === null) return setErrors({ total: BAD_TOTAL })
    // o gasto vem da ficha de agora: os marcadores continuam clicáveis com o editor aberto
    const used = sheet.spellcasting.pact?.used ?? 0
    if (apply((current) => setPact(current, { level: Number(level), total: value, used }))) onDone('edit-pact')
  }

  return (
    <InlineEditor
      label="Espaços de pacto"
      isDraft={!pact}
      blocked={editor.slot.blocked ? editor.slot : null}
      errors={errors}
      onChange={editor.change}
      onSubmit={submit}
      onCancel={() => onDone(pact ? 'edit-pact' : 'add-pact')}
      remove={
        pact
          ? {
              name: 'os espaços de pacto',
              onConfirm: () => {
                apply((current) => setPact(current, null))
                onDone('add-pact')
              },
            }
          : undefined
      }
    >
      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] items-start gap-3">
        <SelectField label="Círculo dos espaços" value={level} options={PACT_LEVELS} onChange={(e) => setLevel(e.target.value)} />
        <TextField
          label="Total de espaços"
          inputMode="numeric"
          value={total}
          error={errors.total}
          onChange={(e) => {
            setTotal(e.target.value)
            setErrors({})
          }}
        />
      </div>
    </InlineEditor>
  )
}
