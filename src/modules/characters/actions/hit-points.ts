import type { CharacterSheet } from '../schema/sheet'
import type { HitPoints } from '../schema/stats'

/** negativo, NaN e infinito contam como zero; decimal é arredondado para baixo */
const whole = (amount: number) => (Number.isFinite(amount) ? Math.max(0, Math.floor(amount)) : 0)

const withHp = (sheet: CharacterSheet, hp: Partial<HitPoints>): CharacterSheet => ({
  ...sheet,
  combat: { ...sheet.combat, hp: { ...sheet.combat.hp, ...hp } },
})

/** os pontos temporários absorvem o dano primeiro */
export function applyDamage(sheet: CharacterSheet, amount: number): CharacterSheet {
  const { current, temp } = sheet.combat.hp
  const damage = whole(amount)
  const absorbed = Math.min(temp, damage)
  return withHp(sheet, { temp: temp - absorbed, current: Math.max(0, current - (damage - absorbed)) })
}

export function applyHealing(sheet: CharacterSheet, amount: number): CharacterSheet {
  const { current, max } = sheet.combat.hp
  // curar nunca reduz quem já está acima do máximo
  const healed = Math.max(current, Math.min(current + whole(amount), max))
  const next = withHp(sheet, { current: healed })
  if (current > 0 || healed === 0) return next
  return { ...next, combat: { ...next.combat, deathSaves: { successes: 0, failures: 0 } } }
}

/** substitui o valor anterior: qual dos dois manter é escolha de quem joga */
export const setTemporaryHp = (sheet: CharacterSheet, amount: number): CharacterSheet =>
  withHp(sheet, { temp: whole(amount) })
