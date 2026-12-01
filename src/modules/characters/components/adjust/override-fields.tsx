import { TextField } from '../../../../components/ui/field'
import type { OverrideForm } from '../../forms/adjustments'

type Props = {
  value: OverrideForm
  /** o campo começa com o calculado, para ajustar a partir dele */
  calculated: number
  error?: string
  label?: string
  /** o nome do campo, quando o diálogo tem mais de um valor manual */
  fieldLabel?: string
  onChange: (value: OverrideForm) => void
}

export function OverrideFields(props: Props) {
  const { value, calculated, error, label = 'Usar um valor meu', fieldLabel = 'Meu valor', onChange } = props

  return (
    <>
      <label className="flex items-center gap-2 text-data">
        <input
          type="checkbox"
          role="switch"
          checked={value.custom}
          onChange={(event) =>
            onChange({ custom: event.target.checked, text: value.text || String(calculated) })
          }
          className="size-4 accent-override"
        />
        {label}
      </label>
      {value.custom && (
        <TextField
          label={fieldLabel}
          inputMode="numeric"
          value={value.text}
          error={error}
          onChange={(event) => onChange({ custom: true, text: event.target.value })}
        />
      )}
    </>
  )
}
