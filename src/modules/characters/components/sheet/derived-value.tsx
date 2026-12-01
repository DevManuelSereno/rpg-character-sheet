import { Pencil } from 'lucide-react'
import type { Derived } from '../../calc/derived'

type Props = { derived: Derived; format?: (value: number) => string }

/** um número calculado; editado à mão, muda de cor e ganha o lápis. Quem o usa põe a `OverrideNote` ao lado */
export function DerivedValue({ derived, format = String }: Props) {
  if (!derived.overridden) return <span>{format(derived.value)}</span>

  return (
    <span className="inline-flex items-center gap-1 text-override">
      <Pencil className="size-3" aria-hidden="true" />
      {format(derived.value)}
    </span>
  )
}

/** o calculado ao lado do valor manual, em linha própria; nada quando não há valor manual */
export function OverrideNote({ derived, format = String }: Props) {
  if (!derived.overridden) return null

  return (
    <span className="block font-ui text-caption font-normal tracking-normal text-override">
      editado · <span className="whitespace-nowrap">calc. {format(derived.calculated)}</span>
    </span>
  )
}
