import type { CharacterSheet } from '../schema/sheet'
import type { HitPoints } from '../schema/stats'

/** negativo, NaN e infinito contam como zero; decimal arredonda para baixo; o teto é o do schema */
const whole = (amount: number) =>
  Number.isFinite(amount) ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.floor(amount))) : 0

const withHp = (sheet: CharacterSheet, hp: Partial<HitPoints>): CharacterSheet => ({
  ...sheet,
  combat: { ...sheet.combat, hp: { ...sheet.combat.hp, ...hp } },
})

/** quem sai de zero zera as salvaguardas contra a morte */
function afterRegaining(before: CharacterSheet, after: CharacterSheet): CharacterSheet {
  if (before.combat.hp.current > 0 || after.combat.hp.current === 0) return after
  return { ...after, combat: { ...after.combat, deathSaves: { successes: 0, failures: 0 } } }
}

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
  return afterRegaining(sheet, withHp(sheet, { current: healed }))
}

/** até onde o atual digitado pode ir; null sem PV máximo definido */
export const currentHpCeiling = ({ current, max }: HitPoints): number | null =>
  max > 0 ? Math.max(max, current) : null

/** o atual digitado direto: não passa pelos temporários */
export function setCurrentHp(sheet: CharacterSheet, amount: number): CharacterSheet {
  const ceiling = currentHpCeiling(sheet.combat.hp)
  const current = ceiling === null ? whole(amount) : Math.min(whole(amount), ceiling)
  return afterRegaining(sheet, withHp(sheet, { current }))
}

export function setDeathSaves(sheet: CharacterSheet, successes: number, failures: number): CharacterSheet {
  const deathSaves = { successes: Math.min(3, whole(successes)), failures: Math.min(3, whole(failures)) }
  return { ...sheet, combat: { ...sheet.combat, deathSaves } }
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
