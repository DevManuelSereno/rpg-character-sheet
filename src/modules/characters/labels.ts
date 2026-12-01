// Termos de D&D em pt-BR, num lugar só.
import type { HitPointStatus } from './calc/defense'
import type { Resource } from './schema/combat'
import type { Ability } from './schema/common'
import type { ClassEntry } from './schema/identity'
import { SKILL_IDS, type SkillId } from './schema/stats'
import type { Condition } from './schema/story'

export const ABILITY_LABELS: Record<Ability, { name: string; short: string }> = {
  str: { name: 'Força', short: 'FOR' },
  dex: { name: 'Destreza', short: 'DES' },
  con: { name: 'Constituição', short: 'CON' },
  int: { name: 'Inteligência', short: 'INT' },
  wis: { name: 'Sabedoria', short: 'SAB' },
  cha: { name: 'Carisma', short: 'CAR' },
}

export const SKILL_LABELS: Record<SkillId, string> = {
  acrobatics: 'Acrobacia',
  animalHandling: 'Lidar com animais',
  arcana: 'Arcana',
  athletics: 'Atletismo',
  deception: 'Enganação',
  history: 'História',
  insight: 'Intuição',
  intimidation: 'Intimidação',
  investigation: 'Investigação',
  medicine: 'Medicina',
  nature: 'Natureza',
  perception: 'Percepção',
  performance: 'Atuação',
  persuasion: 'Persuasão',
  religion: 'Religião',
  sleightOfHand: 'Prestidigitação',
  stealth: 'Furtividade',
  survival: 'Sobrevivência',
}

export const SKILL_IDS_BY_LABEL: SkillId[] = [...SKILL_IDS].sort((a, b) =>
  SKILL_LABELS[a].localeCompare(SKILL_LABELS[b], 'pt-BR'),
)

export const PROFICIENCY_LABELS: Record<0 | 1 | 2, string> = {
  0: 'sem proficiência',
  1: 'proficiente',
  2: 'especialista',
}

export const CONDITION_LABELS: Record<Condition, string> = {
  blinded: 'Cego',
  charmed: 'Enfeitiçado',
  deafened: 'Surdo',
  frightened: 'Amedrontado',
  grappled: 'Agarrado',
  incapacitated: 'Incapacitado',
  invisible: 'Invisível',
  paralyzed: 'Paralisado',
  petrified: 'Petrificado',
  poisoned: 'Envenenado',
  prone: 'Caído',
  restrained: 'Contido',
  stunned: 'Atordoado',
  unconscious: 'Inconsciente',
}

export const HIT_POINT_STATUS_LABELS: Record<HitPointStatus, string> = {
  unset: 'Sem PV definido',
  healthy: 'Saudável',
  wounded: 'Ferido',
  critical: 'Crítico',
  down: 'Caído',
}

export const RECOVER_LABELS: Record<Resource['recover'], string> = {
  short: 'Volta no descanso curto',
  long: 'Volta no descanso longo',
  manual: 'Recupera à mão',
}

/** nome de cada parcela de `Derived` */
export const PART_LABELS: Record<string, string> = {
  ability: 'Modificador do atributo',
  armor: 'Armadura',
  base: 'Base',
  bonus: 'Outro bônus',
  level: 'Nível',
  passiveBase: 'Base passiva',
  proficiency: 'Proficiência',
  shield: 'Escudo',
  skill: 'Perícia',
  strength: 'Força',
}

export const classLine = ({ name, subclass, level }: ClassEntry): string =>
  [name.trim() || 'Classe sem nome', subclass.trim() && `(${subclass.trim()})`, level].filter(Boolean).join(' ')
