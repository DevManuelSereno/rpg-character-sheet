import type { Derived } from '../../calc/derived'
import { formatModifier } from '../../calc/units'
import { PART_LABELS } from '../../labels'

type Props = {
  derived: Derived
  /** como mostrar o total */
  format?: (value: number) => string
  /** como mostrar cada parcela */
  formatPart?: (key: string, value: number) => string
  partNames?: Record<string, string>
}

const signed = (_: string, value: number) => formatModifier(value)

/** a conta parcela a parcela, sempre a calculada: o valor manual não entra */
export function CalcList({ derived, format = formatModifier, formatPart = signed, partNames }: Props) {
  return (
    <dl>
      {derived.parts.map((part) => (
        <div key={part.key} className="flex justify-between gap-2 border-b border-border-soft py-1.5 text-data">
          <dt>{partNames?.[part.key] ?? PART_LABELS[part.key]}</dt>
          <dd className="font-semibold">{formatPart(part.key, part.value)}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-2 py-1.5 text-data font-semibold">
        <dt>Calculado</dt>
        <dd className="text-title">{format(derived.calculated)}</dd>
      </div>
    </dl>
  )
}
