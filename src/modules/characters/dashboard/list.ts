import type { CharacterSummary } from '../services/character-service'

export type SortKey = 'updated' | 'name' | 'level'

export const SORT_LABELS: Record<SortKey, string> = { updated: 'Editados há pouco', name: 'Nome', level: 'Nível' }

export type ListFilter = { query: string; className: string; sort: SortKey }

export const DEFAULT_FILTER: ListFilter = { query: '', className: '', sort: 'updated' }

/** sem acento nem caixa: "ilsa" acha "Ílsa" */
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

const CLASS_SEPARATOR = ' / '
const classNames = (classes: string) =>
  classes
    .split(CLASS_SEPARATOR)
    .map((name) => name.trim())
    .filter(Boolean)

/** cada classe que aparece em algum personagem, uma vez só, em ordem alfabética */
export const classOptions = (items: readonly CharacterSummary[]) =>
  [...new Set(items.flatMap((item) => classNames(item.classes)))].sort((a, b) => a.localeCompare(b, 'pt-BR'))

const bySort: Record<SortKey, (a: CharacterSummary, b: CharacterSummary) => number> = {
  updated: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
  name: (a, b) => a.name.localeCompare(b.name, 'pt-BR'),
  level: (a, b) => b.level - a.level || a.name.localeCompare(b.name, 'pt-BR'),
}

export function visibleCharacters(items: readonly CharacterSummary[], { query, className, sort }: ListFilter) {
  const wanted = fold(query.trim())
  return items
    .filter((item) => fold(item.name).includes(wanted) && (!className || classNames(item.classes).includes(className)))
    .sort(bySort[sort])
}

const DAY_MS = 86_400_000
const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

/** "agora", "hoje", "ontem", "há 5 dias", "há 3 semanas" e, de um mês em diante, a data */
export function editedAgo(iso: string, now: Date = new Date()) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  if (now.getTime() - date.getTime() < 60_000) return 'agora'

  const days = Math.round((startOfDay(now) - startOfDay(date)) / DAY_MS)
  if (days <= 0) return 'hoje'
  if (days === 1) return 'ontem'
  if (days < 7) return `há ${days} dias`
  if (days < 30) {
    const weeks = Math.floor(days / 7)
    return weeks === 1 ? 'há 1 semana' : `há ${weeks} semanas`
  }
  return `em ${date.toLocaleDateString('pt-BR')}`
}
