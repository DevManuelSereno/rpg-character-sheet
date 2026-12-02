import type { ClassEntry } from '../schema/identity'
import { overrideToForm, readOverride, type OverrideForm, type Read } from './adjustments'
import { parseAmount } from './numbers'

type Casting = NonNullable<ClassEntry['casting']>

export type CastingForm = { maxPrepared: string; dcOverride: OverrideForm; attackOverride: OverrideForm }

export const castingToForm = (casting: Casting): CastingForm => ({
  maxPrepared: casting.maxPrepared === null ? '' : String(casting.maxPrepared),
  dcOverride: overrideToForm(casting.dcOverride),
  attackOverride: overrideToForm(casting.attackOverride),
})

/** o atributo da conjuração é da identidade; aqui só o limite de preparadas e os valores manuais */
export function readCasting(form: CastingForm, casting: Casting): Read<Casting> {
  const errors: Record<string, string> = {}
  let maxPrepared = casting.maxPrepared
  if (form.maxPrepared.trim() === '') maxPrepared = null
  else {
    const value = parseAmount(form.maxPrepared)
    if (value === null) errors.maxPrepared = 'Use um número inteiro, como 4, ou deixe vazio para não ter limite.'
    else maxPrepared = value
  }

  return {
    value: {
      ...casting,
      maxPrepared,
      dcOverride: readOverride(form.dcOverride, casting.dcOverride, 'dcOverride', errors),
      attackOverride: readOverride(form.attackOverride, casting.attackOverride, 'attackOverride', errors),
    },
    errors,
  }
}
