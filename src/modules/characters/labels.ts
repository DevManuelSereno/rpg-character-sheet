// Termos de D&D em pt-BR, num lugar só.
import type { HitPointStatus } from './calc/defense'
import type { ItemFilter } from './calc/inventory'
import type { SpellFilter } from './calc/spells'
import type { AboutField } from './actions/story'
import type { Attack, Feature, Resource } from './schema/combat'
import type { Ability, Rules } from './schema/common'
import type { ClassEntry } from './schema/identity'
import type { Coin, Item } from './schema/inventory'
import type { DistanceUnit, WeightUnit } from './schema/sheet'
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

export const RULES_LABELS: Record<Rules, string> = { '2024': '2024', '2014': '2014', custom: 'Própria' }

export const DISTANCE_UNIT_LABELS: Record<DistanceUnit, string> = { m: 'Metros', ft: 'Pés', sq: 'Quadrados' }

export const WEIGHT_UNIT_LABELS: Record<WeightUnit, string> = { kg: 'Quilos', lb: 'Libras' }

export const ATTACK_KIND_LABELS: Record<Attack['kind'], string> = {
  melee: 'Corpo a corpo',
  ranged: 'À distância',
  spell: 'Magia',
}

export const ATTACK_MODE_LABELS: Record<Attack['mode'], string> = {
  attack: 'Jogada de ataque',
  save: 'Salvaguarda do alvo',
}

export const capitalized = (text: string): string => text.charAt(0).toLocaleUpperCase('pt-BR') + text.slice(1)

export const RECOVER_OPTIONS: Record<Resource['recover'], string> = {
  short: 'Descanso curto',
  long: 'Descanso longo',
  manual: 'À mão',
}

/** sugestões; o campo aceita qualquer texto */
export const DAMAGE_TYPES = [
  'perfurante', 'cortante', 'concussão', 'ácido', 'elétrico', 'fogo', 'força', 'frio', 'necrótico', 'psíquico',
  'radiante', 'trovejante', 'veneno', 'outro',
]

export const SOURCE_LABELS: Record<Feature['source'], string> = {
  class: 'Classe',
  species: 'Espécie',
  feat: 'Talento',
  item: 'Item',
  other: 'Outra',
}

export type CombatCost = Exclude<Feature['cost'], 'none'>
export type CombatSection = 'attacks' | CombatCost

type SectionLabels = { title: string; filter: string; one: string; empty: string; first: string }

/** as seções da aba Combate, na ordem da tela */
export const COMBAT_SECTIONS: (SectionLabels & { id: CombatSection })[] = [
  {
    id: 'attacks', title: 'Ataques', filter: 'Ataques', one: 'ataque',
    empty: 'Nenhum ataque. Armas e magias que você usa para atacar aparecem aqui.',
    first: 'Adicionar o primeiro ataque',
  },
  {
    id: 'action', title: 'Ações', filter: 'Ações', one: 'ação',
    empty: 'Nenhuma ação além das padrão. Habilidades e itens que gastam a sua ação aparecem aqui.',
    first: 'Adicionar a primeira ação',
  },
  {
    id: 'bonus', title: 'Ações bônus', filter: 'Bônus', one: 'ação bônus',
    empty: 'Nenhuma ação bônus. Habilidades que gastam a ação bônus aparecem aqui.',
    first: 'Adicionar a primeira ação bônus',
  },
  {
    id: 'reaction', title: 'Reações', filter: 'Reações', one: 'reação',
    empty: 'Nenhuma reação. O que você faz fora do seu turno aparece aqui.',
    first: 'Adicionar a primeira reação',
  },
  {
    id: 'free', title: 'Ações livres', filter: 'Livres', one: 'ação livre',
    empty: 'Nenhuma ação livre.',
    first: 'Adicionar a primeira ação livre',
  },
]

export const COST_LABELS: Record<CombatCost, string> = {
  action: 'Ação',
  bonus: 'Ação bônus',
  reaction: 'Reação',
  free: 'Ação livre',
}

export const STANDARD_ACTIONS = [
  'Atacar', 'Disparada', 'Desengajar', 'Esquivar', 'Ajudar', 'Esconder', 'Preparar', 'Procurar',
]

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

export const ITEM_TYPE_LABELS: Record<Item['type'], string> = {
  gear: 'Item',
  weapon: 'Arma',
  armor: 'Armadura',
  shield: 'Escudo',
  consumable: 'Consumível',
  tool: 'Ferramenta',
}

export const ARMOR_CATEGORY_LABELS = { light: 'Leve', medium: 'Média', heavy: 'Pesada' } as const

/** moedas na ordem do menor para o maior valor; a sigla é a das regras em pt-BR */
export const COIN_LABELS: Record<Coin, { name: string; short: string }> = {
  cp: { name: 'Cobre', short: 'PC' },
  sp: { name: 'Prata', short: 'PP' },
  ep: { name: 'Electrum', short: 'PE' },
  gp: { name: 'Ouro', short: 'PO' },
  pp: { name: 'Platina', short: 'PL' },
}

export const ITEM_FILTERS: { id: ItemFilter; label: string }[] = [
  { id: 'all', label: 'Tudo' },
  { id: 'equipped', label: 'Equipados' },
  { id: 'weapon', label: 'Armas' },
  { id: 'protection', label: 'Proteção' },
  { id: 'consumable', label: 'Consumíveis' },
]

export const SPELL_FILTERS: { id: SpellFilter; label: string }[] = [
  { id: 'all', label: 'Tudo' },
  { id: 'prepared', label: 'Preparadas' },
  { id: 'concentration', label: 'Concentração' },
  { id: 'ritual', label: 'Ritual' },
]

/** as origens da aba Características, na ordem da tela */
export const FEATURE_SECTIONS: { id: Feature['source']; title: string }[] = [
  { id: 'class', title: 'Classe' },
  { id: 'species', title: 'Espécie' },
  { id: 'feat', title: 'Talentos' },
  { id: 'item', title: 'Itens' },
  { id: 'other', title: 'Outras' },
]

/** campos curtos do Sobre, na ordem da tela */
export const ABOUT_TRAITS: [AboutField, string][] = [
  ['gender', 'Gênero'], ['age', 'Idade'], ['height', 'Altura'], ['weight', 'Peso'], ['size', 'Tamanho'],
  ['eyes', 'Olhos'], ['skin', 'Pele'], ['hair', 'Cabelo'], ['faith', 'Fé'],
]

/** textos longos do Sobre, um bloco cada */
export const ABOUT_BLOCKS: [AboutField, string][] = [
  ['appearance', 'Aparência'], ['traits', 'Traços de personalidade'], ['ideals', 'Ideais'], ['bonds', 'Vínculos'],
  ['flaws', 'Defeitos'], ['backstory', 'História'], ['extra', 'Informações adicionais'],
]
