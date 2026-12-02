'use client'

import { Search } from 'lucide-react'
import { useId, useState } from 'react'
import { EmptyList } from '../../../../components/ui/empty-state'
import { Section } from '../../../../components/ui/section'
import { useFocusTarget } from '../../../../components/ui/use-focus-target'
import { newFeature } from '../../actions/records'
import { matchesQuery } from '../../calc/search'
import { FEATURE_SECTIONS } from '../../labels'
import type { Feature } from '../../schema/combat'
import { newId } from '../../schema/new-id'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'
import { FeatureEditor } from '../combat/feature-editor'
import { Draft } from '../sheet/draft'
import { FeatureLine } from './feature-line'

/** `trait:` e não `feature:`: o Combate também edita habilidades, e as duas abas ficam montadas */
const OWN_EDITOR = /^trait:/

export function FeaturesTab() {
  const { sheet } = useSheet()
  const editor = useEditor()
  const [query, setQuery] = useState('')
  const [onlyAction, setOnlyAction] = useState(false)
  const [closed, setClosed] = useState<ReadonlySet<Feature['source']>>(new Set())
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  const searchId = useId()
  const focusLater = useFocusTarget()

  const key = editor.slot.key ?? ''
  const [kind, id, draftSource] = key.split(':')
  const narrowed = query.trim() !== '' || onlyAction
  const editingSource: Feature['source'] | undefined =
    kind !== 'trait' ? undefined : id === 'new' ? (draftSource as Feature['source']) : sheet.features.find((f) => f.id === id)?.source

  const leave = () => !OWN_EDITOR.test(key) || editor.leave()
  const matches = (feature: Feature) => matchesQuery(feature.name, query) && (!onlyAction || feature.cost !== 'none')

  function open(next: string) {
    if (!editor.open(next)) return
    // abrir um editor limpa busca e filtro, para o item ficar à vista
    setQuery('')
    setOnlyAction(false)
    setClosed(new Set())
  }

  function done(focusId: string) {
    editor.close()
    focusLater(focusId)
  }

  function toggleSection(source: Feature['source']) {
    if (editingSource === source && !editor.leave()) return
    setClosed((current) => {
      const next = new Set(current)
      if (!next.delete(source)) next.add(source)
      return next
    })
  }

  const toggleRow = (featureId: string) =>
    setExpanded((current) => {
      const next = new Set(current)
      if (!next.delete(featureId)) next.add(featureId)
      return next
    })

  const shown = FEATURE_SECTIONS.filter(
    (section) =>
      !narrowed || editingSource === section.id || sheet.features.some((feature) => feature.source === section.id && matches(feature)),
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
          placeholder="Nome da característica"
          value={query}
          onChange={(event) => {
            if (leave()) setQuery(event.target.value)
          }}
          className="h-9 w-52 rounded-sm border border-border-control bg-surface-raised px-2 text-data"
        />
        <div role="group" aria-label="Filtrar" className="flex flex-wrap gap-1">
          {[
            { value: false, label: 'Tudo' },
            { value: true, label: 'Com ação' },
          ].map((option) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={onlyAction === option.value}
              onClick={() => {
                if (leave()) setOnlyAction(option.value)
              }}
              className="min-h-7 rounded-full border border-border bg-surface-raised px-3 text-label transition hover:border-title aria-pressed:border-title aria-pressed:bg-title aria-pressed:text-bg"
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {narrowed && shown.length === 0 && (
        <EmptyList
          action="Limpar busca e filtro"
          onAction={() => {
            setQuery('')
            setOnlyAction(false)
            focusLater(searchId)
          }}
        >
          Nenhuma característica com esse filtro.
        </EmptyList>
      )}

      {shown.map((section) => {
        const all = sheet.features.filter((feature) => feature.source === section.id)
        const draftKey = `trait:new:${section.id}`
        const isDraft = key === draftKey
        const addId = `add-trait-${section.id}`
        const edit = { addId, editId: '' }

        return (
          <Section
            key={section.id}
            title={section.title}
            count={all.length}
            // com busca ou filtro as seções ficam abertas
            open={narrowed || editingSource === section.id || !closed.has(section.id)}
            onToggle={() => !narrowed && toggleSection(section.id)}
            add={{ id: addId, label: `Adicionar em ${section.title}`, onClick: () => open(draftKey) }}
          >
            {isDraft && (
              <Draft create={() => ({ ...newFeature(newId(), 'none', sheet.settings.defaultRules), source: section.id })}>
                {(draft) => (
                  <FeatureEditor
                    base={draft}
                    isNew
                    section="action"
                    features={{ ...edit, editId: `edit-trait-${draft.id}` }}
                    onDone={done}
                  />
                )}
              </Draft>
            )}

            <ul>
              {all.filter(matches).map((feature) =>
                key === `trait:${feature.id}` ? (
                  <li key={feature.id}>
                    <FeatureEditor
                      base={feature}
                      isNew={false}
                      section="action"
                      features={{ ...edit, editId: `edit-trait-${feature.id}` }}
                      onDone={done}
                    />
                  </li>
                ) : (
                  <FeatureLine
                    key={feature.id}
                    feature={feature}
                    expanded={expanded.has(feature.id)}
                    onToggle={() => toggleRow(feature.id)}
                    onEdit={() => open(`trait:${feature.id}`)}
                  />
                ),
              )}
            </ul>

            {all.length === 0 && !isDraft && (
              <EmptyList action="Adicionar" onAction={() => open(draftKey)}>
                Nada em {section.title} ainda.
              </EmptyList>
            )}
          </Section>
        )
      })}
    </div>
  )
}
