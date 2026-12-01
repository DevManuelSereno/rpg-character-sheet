import type { CharacterSheet } from '../schema/sheet'
import type { HitPoints } from '../schema/stats'

/** negativo, NaN e infinito contam como zero; decimal arredonda para baixo; o teto é o do schema */
const whole = (amount: number) =>
  Number.isFinite(amount) ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.floor(amount))) : 0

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

/**
 * Baixar o máximo apara o atual; zero é "sem PV definido" e não apaga o atual.
 * Quem ainda não tinha máximo nem atual começa cheio, em vez de caído.
 */
export function setMaxHp(sheet: CharacterSheet, amount: number): CharacterSheet {
  const max = whole(amount)
  const hp = sheet.combat.hp
  if (hp.max === 0 && hp.current === 0) return withHp(sheet, { max, current: max })
  return withHp(sheet, { max, current: max > 0 ? Math.min(hp.current, max) : hp.current })
}

/** um total igual ao nível volta a ser calculado, para acompanhar o nível */
export function setHitDiceTotal(sheet: CharacterSheet, classId: string, total: number | null): CharacterSheet {
  const classes = sheet.identity.classes.map((entry) => {
    if (entry.id !== classId) return entry
    const manual = total === null ? null : whole(total)
    return { ...entry, hitDiceTotal: manual === entry.level ? null : manual }
  })
  return { ...sheet, identity: { ...sheet.identity, classes } }
}
