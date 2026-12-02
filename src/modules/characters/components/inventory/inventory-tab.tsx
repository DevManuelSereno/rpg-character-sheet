'use client'

import { Search } from 'lucide-react'
import { useId, useState } from 'react'
import { Button } from '../../../../components/ui/button'
import { EmptyList } from '../../../../components/ui/empty-state'
import { Section } from '../../../../components/ui/section'
import { useFocusTarget } from '../../../../components/ui/use-focus-target'
import { endAttunement, equipItem, newItem, setItemQuantity, setOtherPossessions } from '../../actions/inventory'
import { attunement, displacedBy, matchesFilter, type ItemFilter } from '../../calc/inventory'
import { matchesQuery } from '../../calc/search'
import { ITEM_FILTERS } from '../../labels'
import { newId } from '../../schema/new-id'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'
import { Draft } from '../sheet/draft'
import { FreeText } from '../sheet/free-text'
import { ItemEditor } from './item-editor'
import { ItemRow } from './item-row'
import { MoneyPanel } from './money-panel'

const OWN_EDITOR = /^item:/

export function InventoryTab() {
  const { sheet, apply } = useSheet()
  const editor = useEditor()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<ItemFilter>('all')
  const [closed, setClosed] = useState(false)
  const [notice, setNotice] = useState('')
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  const searchId = useId()
  const focusLater = useFocusTarget()

  const { items } = sheet.inventory
  const unit = sheet.settings.weightUnit
  const narrowed = query.trim() !== '' || filter !== 'all'
  const isDraft = editor.slot.key === 'item:new'
  const found = items.filter((item) => matchesQuery(item.name, query) && matchesFilter(item, filter))
  const sintony = attunement(sheet)
  const attuned = items.filter((item) => item.attuned)

  /** só um editor desta aba impede de filtrar e buscar */
  const leave = () => !OWN_EDITOR.test(editor.slot.key ?? '') || editor.leave()

  function open(key: string) {
    if (!editor.open(key)) return
    // abrir um editor limpa busca e filtro, para o item ficar à vista
    setQuery('')
    setFilter('all')
    setClosed(false)
  }

  function done(focusId: string) {
    editor.close()
    setClosed(false)
    focusLater(focusId)
  }

  function toggleSection() {
    if (OWN_EDITOR.test(editor.slot.key ?? '') && !editor.leave()) return
    setClosed((current) => !current)
  }

  const toggleRow = (id: string) =>
    setExpanded((current) => {
      const next = new Set(current)
      if (!next.delete(id)) next.add(id)
      return next
    })

  return (
    <div className="@container">
      <MoneyPanel />

      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
        <label htmlFor={searchId} className="flex items-center gap-2 text-label text-text-muted">
          <Search className="size-4" aria-hidden="true" />
          Buscar
        </label>
        <input
          id={searchId}
          type="search"
          placeholder="Nome do item"
          value={query}
          onChange={(event) => {
            if (leave()) setQuery(event.target.value)
          }}
          className="h-9 w-52 rounded-sm border border-border-control bg-surface-raised px-2 text-data"
        />
        <div role="group" aria-label="Filtrar" className="flex flex-wrap gap-1">
          {ITEM_FILTERS.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={filter === option.id}
              onClick={() => {
                if (leave()) setFilter(option.id)
              }}
              className="min-h-7 rounded-full border border-border bg-surface-raised px-3 text-label transition hover:border-title aria-pressed:border-title aria-pressed:bg-title aria-pressed:text-bg"
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <Section
        title="Equipamento"
        count={items.length}
        // com busca ou filtro a seção fica aberta
        open={narrowed || !closed}
        onToggle={() => !narrowed && toggleSection()}
        add={{ id: 'add-items', label: 'Adicionar item', onClick: () => open('item:new') }}
      >
        {narrowed && found.length === 0 && (
          <EmptyList
            action="Limpar busca e filtro"
            onAction={() => {
              setQuery('')
              setFilter('all')
              focusLater(searchId)
            }}
          >
            {query.trim() ? `Nenhum item com “${query.trim()}”.` : 'Nenhum item neste filtro.'}
          </EmptyList>
        )}

        {isDraft && (
          <Draft create={() => newItem(newId(), 'gear', sheet.settings.defaultRules)}>
            {(draft) => <ItemEditor base={draft} isNew onDone={done} />}
          </Draft>
        )}

        {/* a região existe sempre, para o leitor de tela anunciar o que mudar nela */}
        <p role="status" className="px-4 text-label text-text-muted empty:hidden">
          {notice}
        </p>

        <ul>
          {found.map((item) =>
            editor.slot.key === `item:${item.id}` ? (
              <li key={item.id}>
                <ItemEditor base={item} isNew={false} onDone={done} />
              </li>
            ) : (
              <ItemRow
                key={item.id}
                item={item}
                unit={unit}
                expanded={expanded.has(item.id)}
                onToggle={() => toggleRow(item.id)}
                onEdit={() => open(`item:${item.id}`)}
                onEquip={(on) => {
                  const out = on ? displacedBy(items, item.id).map((other) => other.name) : []
                  setNotice(out.length > 0 ? `${out.join(' e ')} foi desequipado para equipar ${item.name}.` : '')
                  apply((current) => equipItem(current, item.id, on))
                }}
                onQuantity={(quantity) => apply((current) => setItemQuantity(current, item.id, quantity))}
              />
            ),
          )}
        </ul>

        {items.length === 0 && !isDraft && (
          <EmptyList action="Adicionar o primeiro item" onAction={() => open('item:new')}>
            A mochila está vazia. Armas, armaduras e tudo o que o personagem carrega aparecem aqui.
          </EmptyList>
        )}
      </Section>

      <section className="border-b border-border" aria-labelledby="attune-title">
        <h2
          id="attune-title"
          className="flex min-h-12 items-center gap-2 border-b border-border-soft bg-surface-sunken px-4"
        >
          <span className="font-display text-short text-title">Sintonização</span>
          <span className={`text-label ${sintony.over ? 'text-damage' : 'text-text-muted'}`}>
            {sintony.count} / {sintony.max}
            {sintony.over && ' · acima do limite'}
          </span>
        </h2>
        {attuned.length === 0 ? (
          <p className="p-4 text-data text-text-muted">
            Nenhum item sintonizado. Marque “Sintonizado” no editor do item.
          </p>
        ) : (
          <ul>
            {attuned.map((item, index) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 border-b border-border-soft px-4 py-2 text-data last:border-b-0"
              >
                <span className="min-w-0 break-words">{item.name}</span>
                <Button
                  id={`end-attune-${item.id}`}
                  aria-label={`Encerrar a sintonização de ${item.name}`}
                  onClick={() => {
                    // o botão some com a linha: o foco vai ao próximo "Encerrar", ou ao "+" do Equipamento
                    const next = attuned[index + 1] ?? attuned[index - 1]
                    focusLater(next ? `end-attune-${next.id}` : 'add-items')
                    apply((current) => endAttunement(current, item.id))
                  }}
                >
                  Encerrar
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <FreeText
        title="Outras posses"
        placeholder="Terras, dívidas, favores, o que não precisa de peso nem quantidade"
        value={sheet.inventory.otherPossessions}
        onChange={(text) => apply((current) => setOtherPossessions(current, text))}
      />
    </div>
  )
}
