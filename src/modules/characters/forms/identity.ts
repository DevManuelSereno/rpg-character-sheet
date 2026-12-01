import type { Ability, Rules } from '../schema/common'
import type { ClassEntry, Identity } from '../schema/identity'
import { parseInteger } from './numbers'
import { NAME_REQUIRED, parsed, type Parsed } from './parsed'

export type ClassForm = {
  /** o da classe existente; nas novas, um provisório que a leitura troca */
  id: string
  name: string
  subclass: string
  level: string
  rules: Rules
  /** o atributo de conjuração; vazio = não conjura */
  casting: Ability | ''
}

export type IdentityForm = Pick<
  Identity,
  'name' | 'playerName' | 'pronouns' | 'alignment' | 'species' | 'subspecies' | 'background'
> & { xp: string; xpNext: string; classes: ClassForm[] }

export const newClassForm = (id: string, rules: Rules): ClassForm => ({
  id,
  name: '',
  subclass: '',
  level: '1',
  rules,
  casting: '',
})

export const identityToForm = (identity: Identity): IdentityForm => ({
  name: identity.name,
  playerName: identity.playerName,
  pronouns: identity.pronouns,
  alignment: identity.alignment,
  species: identity.species,
  subspecies: identity.subspecies,
  background: identity.background,
  xp: String(identity.xp ?? ''),
  xpNext: String(identity.xpNext ?? ''),
  classes: identity.classes.map((entry) => ({
    id: entry.id,
    name: entry.name,
    subclass: entry.subclass,
    level: String(entry.level),
    rules: entry.rules,
    casting: entry.casting?.ability ?? '',
  })),
})

const readLevel = (text: string): number | null => {
  const level = parseInteger(text)
  return level !== null && level >= 1 && level <= 20 ? level : null
}

/** trocar o atributo mantém os valores manuais e o limite de preparadas */
function casting(ability: Ability | '', before: ClassEntry['casting']): ClassEntry['casting'] {
  if (ability === '') return null
  if (before) return { ...before, ability }
  return { ability, dcOverride: null, attackOverride: null, maxPrepared: null }
}

export function parseIdentityForm(form: IdentityForm, base: Identity, newId: () => string): Parsed<Identity> {
  const errors: Record<string, string> = {}
  if (!form.name.trim()) errors.name = NAME_REQUIRED
  form.classes.forEach((entry, index) => {
    if (readLevel(entry.level) === null) errors[`classes.${index}.level`] = 'Use um nível de 1 a 20.'
  })

  /** vazio é sem valor */
  const readXp = (field: 'xp' | 'xpNext') => {
    if (form[field].trim() === '') return null
    const xp = parseInteger(form[field])
    if (xp === null || xp < 0) errors[field] = 'Use um número a partir de 0, ou deixe em branco.'
    return xp
  }
  const xp = readXp('xp')
  const xpNext = readXp('xpNext')

  return parsed(errors, () => ({
    ...base,
    name: form.name,
    playerName: form.playerName,
    pronouns: form.pronouns,
    alignment: form.alignment,
    species: form.species,
    subspecies: form.subspecies,
    background: form.background,
    xp,
    xpNext,
    classes: form.classes.map((typed) => {
      const before = base.classes.find((entry) => entry.id === typed.id)
      const entry: ClassEntry = before ?? {
        id: newId(),
        name: '',
        subclass: '',
        level: 1,
        rules: typed.rules,
        hitDie: 8,
        hitDiceTotal: null,
        hitDiceUsed: 0,
        casting: null,
      }
      return {
        ...entry,
        name: typed.name,
        subclass: typed.subclass,
        level: readLevel(typed.level)!,
        rules: typed.rules,
        casting: casting(typed.casting, entry.casting),
      }
    }),
  }))
}
