import type { Attack, DamageLine } from '../schema/combat'
import type { CharacterSheet } from '../schema/sheet'
import { modifierOf, proficiencyBonus } from './abilities'
import { derive, type Derived } from './derived'
import { formatModifier } from './units'

export function attackRoll(sheet: CharacterSheet, attack: Attack): Derived {
  return derive(
    [
      { key: 'ability', value: modifierOf(sheet, attack.ability) },
      { key: 'proficiency', value: attack.proficient ? proficiencyBonus(sheet).value : 0 },
      { key: 'bonus', value: attack.bonus },
    ],
    attack.attackOverride,
  )
}

/** CD de um ataque resolvido por salvaguarda do alvo */
export function attackDc(sheet: CharacterSheet, attack: Attack): Derived {
  return derive(
    [
      { key: 'base', value: 8 },
      { key: 'proficiency', value: proficiencyBonus(sheet).value },
      { key: 'ability', value: modifierOf(sheet, attack.ability) },
    ],
    attack.dcOverride,
  )
}

export function damageText(sheet: CharacterSheet, attack: Attack, line: DamageLine): string {
  const modifier = (line.addAbility ? modifierOf(sheet, attack.ability) : 0) + line.bonus
  const dice = line.dice.trim()
  // sem dados o número já é o dano, que nunca é negativo
  if (!dice) return String(Math.max(0, modifier))
  return modifier === 0 ? dice : `${dice}${formatModifier(modifier)}`
}
