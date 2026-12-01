'use client'

import { Search } from 'lucide-react'
import { useId, useState } from 'react'
import { EmptyList } from '../../../../components/ui/empty-state'
import { Section } from '../../../../components/ui/section'
import { useFocusTarget } from '../../../../components/ui/use-focus-target'
import { matchesQuery } from '../../calc/search'
import { COMBAT_SECTIONS, type CombatSection } from '../../labels'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'
import { AttackList } from './attack-list'
import { FeatureList } from './feature-list'
import type { ListControls, SectionId } from './list-controls'
import { MasterySection } from './mastery-section'

type Filter = CombatSection | 'all'

const FILTERS = [{ id: 'all' as const, filter: 'Tudo' }, ...COMBAT_SECTIONS]

const flip = <T,>(set: ReadonlySet<T>, item: T): ReadonlySet<T> => {
  const next = new Set(set)
  if (!next.delete(item)) next.add(item)
  return next
}

export function CombatTab() {
  const { sheet } = useSheet()
  const editor = useEditor()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [closed, setClosed] = useState<ReadonlySet<SectionId>>(new Set())
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  const searchId = useId()
  const focusLater = useFocusTarget()

  const searching = query.trim() !== ''
  /** só um editor desta aba impede de filtrar e buscar; os de fora continuam onde estão */
  const leave = () => !/^(attack|feature|mastery):/.test(editor.slot.key ?? '') || editor.leave()
  const reveal = (section: SectionId) =>
    setClosed((current) => new Set([...current].filter((id) => id !== section)))

  const controls: ListControls = {
    editing: editor.slot.key,
    searching,
    row: (id) => ({ expanded: expanded.has(id), onToggle: () => setExpanded((current) => flip(current, id)) }),
    // abrir um editor limpa busca e filtro, para o item ficar à vista
    open(key, section) {
      if (!editor.open(key)) return
      setQuery('')
      setFilter('all')
      reveal(section)
    },
    done(focusId, section) {
      editor.close()
      reveal(section)
      focusLater(focusId)
    },
  }

  /** a seção em que o editor aberto está */
  function editingSection(): SectionId | null {
    const [kind, id, cost] = editor.slot.key?.split(':') ?? []
    if (kind === 'attack') return 'attacks'
    if (kind === 'mastery') return 'mastery'
    if (kind !== 'feature') return null
    if (id === 'new') return cost as CombatSection
    const found = sheet.features.find((feature) => feature.id === id)
    return found && found.cost !== 'none' ? found.cost : null
  }

  function toggle(section: SectionId) {
    if (editingSection() === section && !editor.leave()) return
    setClosed((current) => flip(current, section))
  }

  const countOf = (section: CombatSection) =>
    section === 'attacks' ? sheet.attacks : sheet.features.filter((feature) => feature.cost === section)

  const shown = COMBAT_SECTIONS.filter(
    (section) =>
      (filter === 'all' || filter === section.id) &&
      (!searching || countOf(section.id).some((record) => matchesQuery(record.name, query))),
  )

  return (
    <div className="@container">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
        <label htmlFor={searchId} className="flex items-center gap-2 text-label text-text-muted">
          <Search className="size-4" aria-hidden="true" />
          Buscar
        </label>
        <input
          id={searchId}
          type="search"
          placeholder="Nome em Combate"
          value={query}
          onChange={(event) => {
            if (leave()) setQuery(event.target.value)
          }}
          className="h-9 w-52 rounded-sm border border-border-control bg-surface-raised px-2 text-data"
        />
        <div role="group" aria-label="Filtrar" className="flex flex-wrap gap-1">
          {FILTERS.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={filter === option.id}
              onClick={() => {
                if (leave()) setFilter(option.id)
              }}
              className="min-h-7 rounded-full border border-border bg-surface-raised px-3 text-label transition hover:border-title aria-pressed:border-title aria-pressed:bg-title aria-pressed:text-bg"
            >
              {option.filter}
            </button>
          ))}
        </div>
      </div>

      {searching && shown.length === 0 && (
        <EmptyList
          action="Limpar busca"
          onAction={() => {
            setQuery('')
            focusLater(searchId)
          }}
        >
          Nada em Combate com “{query.trim()}”.
        </EmptyList>
      )}

      {shown.map((section) => (
        <Section
          key={section.id}
          title={section.title}
          count={countOf(section.id).length}
          // com busca as seções ficam abertas
          open={searching || !closed.has(section.id)}
          onToggle={() => !searching && toggle(section.id)}
          add={{
            id: `add-${section.id}`,
            label: `Adicionar ${section.one}`,
            onClick: () =>
              controls.open(section.id === 'attacks' ? 'attack:new' : `feature:new:${section.id}`, section.id),
          }}
        >
          {section.id === 'attacks' ? (
            <AttackList query={query} controls={controls} />
          ) : (
            <FeatureList cost={section.id} query={query} controls={controls} />
          )}
        </Section>
      ))}

      {!searching && (filter === 'all' || filter === 'attacks') && (
        <MasterySection open={!closed.has('mastery')} onToggle={() => toggle('mastery')} controls={controls} />
      )}
    </div>
  )
}
