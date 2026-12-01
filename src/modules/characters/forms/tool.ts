import type { Tool } from '../actions/traits'
import { overrideToForm, readOverride, type OverrideForm } from './adjustments'
import { parseInteger } from './numbers'
import { NAME_REQUIRED, parsed, type Parsed } from './parsed'

export type ToolForm = Pick<Tool, 'name' | 'ability' | 'level'> & { bonus: string; override: OverrideForm }

export const toolToForm = ({ name, ability, level, bonus, override }: Tool): ToolForm => ({
  name,
  ability,
  level,
  bonus: String(bonus),
  override: overrideToForm(override),
})

const readBonus = (text: string) => (text.trim() === '' ? 0 : parseInteger(text))

/** a ferramenta como o formulário está agora, para a conta aparecer antes de salvar */
export const previewTool = (form: ToolForm, base: Tool): Tool => ({
  ...base,
  ability: form.ability,
  level: form.level,
  bonus: readBonus(form.bonus) ?? base.bonus,
  override: readOverride(form.override, base.override, 'override', {}),
})

export function parseToolForm(form: ToolForm, base: Tool): Parsed<Tool> {
  const errors: Record<string, string> = {}
  if (!form.name.trim()) errors.name = NAME_REQUIRED
  if (readBonus(form.bonus) === null) errors.bonus = 'Use um número inteiro, como 2 ou -1.'
  readOverride(form.override, base.override, 'override', errors)

  return parsed(errors, () => ({ ...previewTool(form, base), name: form.name }))
}
