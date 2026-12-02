'use client'

import { Pencil, Plus, Search } from 'lucide-react'
import { useId, useState } from 'react'
import { Button } from '../../../../components/ui/button'
import { EmptyList } from '../../../../components/ui/empty-state'
import { IconButton } from '../../../../components/ui/icon-button'
import { Pips } from '../../../../components/ui/pips'
import { Section } from '../../../../components/ui/section'
import { useFocusTarget } from '../../../../components/ui/use-focus-target'
import { spendSlot } from '../../actions/rest'
import { newSpell, setNotes, setPrepared } from '../../actions/spells'
import { remaining } from '../../calc/derived'
import { matchesQuery } from '../../calc/search'
import { matchesSpellFilter, visibleLevels, type SpellFilter } from '../../calc/spells'
import { SPELL_FILTERS } from '../../labels'
import { newId } from '../../schema/new-id'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'
import { Draft } from '../sheet/draft'
import { FreeText } from '../sheet/free-text'
import { CastingPanel } from './casting-panel'
import { PactEditor, SlotTotalEditor } from './slot-editors'
import { SpellEditor, levelName } from './spell-editor'
import { SPELL_COLUMNS, SpellRow } from './spell-row'

const OWN_EDITOR = /^(spell|slots|pact):/

export function SpellsTab() {
  const { sheet, apply } = useSheet()
  const editor = useEditor()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<SpellFilter>('all')
  const [closed, setClosed] = useState<ReadonlySet<number>>(new Set())
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  const searchId = useId()
  const focusLater = useFocusTarget()

  const { spellcasting } = sheet
  const { spells, slots, pact } = spellcasting
  const key = editor.slot.key ?? ''
  const [kind, id, draftLevel] = key.split(':')
  const narrowed = query.trim() !== '' || filter !== 'all'
  const firstCaster = sheet.identity.classes.find((entry) => entry.casting)?.id ?? null

  // o círculo do editor aberto aparece mesmo sem magia nem espaço
  const editingLevel =
    kind === 'slots' ? Number(id) : kind === 'spell' ? (id === 'new' ? Number(draftLevel) : spells.find((s) => s.id === id)?.level) : undefined
  const levels = [...new Set([...visibleLevels(sheet), ...(editingLevel === undefined ? [] : [editingLevel])])].sort((a, b) => a - b)

  /** só um editor desta aba impede de filtrar e buscar */
  const leave = () => !OWN_EDITOR.test(key) || editor.leave()

  function open(next: string) {
    if (!editor.open(next)) return
    // abrir um editor limpa busca e filtro, para o item ficar à vista
    setQuery('')
    setFilter('all')
    setClosed(new Set())
  }

  function done(focusId: string) {
    editor.close()
    // o círculo some quando fica sem magia e sem espaço: o foco cai no "Nova magia"
    focusLater(focusId, 'new-spell')
  }

  function toggleLevel(level: number) {
    if (editingLevel === level && OWN_EDITOR.test(key) && !editor.leave()) return
    setClosed((current) => {
      const next = new Set(current)
      if (!next.delete(level)) next.add(level)
      return next
    })
  }

  const toggleRow = (spellId: string) =>
    setExpanded((current) => {
      const next = new Set(current)
      if (!next.delete(spellId)) next.add(spellId)
      return next
    })

  const shown = levels.filter((level) => {
    if (!narrowed || editingLevel === level) return true
    return spells.some((spell) => spell.level === level && matchesQuery(spell.name, query) && matchesSpellFilter(spell, filter))
  })
  const firstHidden = Array.from({ length: 9 }, (_, index) => index + 1).find((level) => !levels.includes(level))
  const isEmpty = spells.length === 0 && levels.length === 0 && !pact && kind !== 'pact'

  return (
    <div className="@container">
      <CastingPanel />

      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
        <label htmlFor={searchId} className="flex items-center gap-2 text-label text-text-muted">
          <Search className="size-4" aria-hidden="true" />
          Buscar
        </label>
        <input
          id={searchId}
          type="search"
          placeholder="Nome da magia"
          value={query}
          onChange={(event) => {
            if (leave()) setQuery(event.target.value)
          }}
          className="h-9 w-52 rounded-sm border border-border-control bg-surface-raised px-2 text-data"
        />
        <div role="group" aria-label="Filtrar" className="flex flex-wrap gap-1">
          {SPELL_FILTERS.map((option) => (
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
        <Button className="ml-auto" id="new-spell" onClick={() => open('spell:new:1')}>
          <Plus className="size-4" aria-hidden="true" />
          Nova magia
        </Button>
      </div>

      {narrowed && shown.length === 0 && (
        <EmptyList
          action="Limpar busca e filtro"
          onAction={() => {
            setQuery('')
            setFilter('all')
            focusLater(searchId)
          }}
        >
          {query.trim() ? `Nenhuma magia com “${query.trim()}”.` : 'Nenhuma magia neste filtro.'}
        </EmptyList>
      )}

      {isEmpty && (
        <EmptyList action="Adicionar a primeira magia" onAction={() => open('spell:new:0')}>
          Nenhuma magia. Truques e magias ficam aqui, separados por círculo, com os espaços ao lado.
        </EmptyList>
      )}

      {shown.map((level) => {
        const all = spells.filter((spell) => spell.level === level)
        const list = all.filter((spell) => matchesQuery(spell.name, query) && matchesSpellFilter(spell, filter))
        const isDraft = key === `spell:new:${level}`
        const pool = level > 0 ? slots[String(level) as '1'] : null

        return (
          <Section
            key={level}
            title={levelName(level)}
            count={all.length}
            // com busca ou filtro as seções ficam abertas
            open={narrowed || editingLevel === level || !closed.has(level)}
            onToggle={() => !narrowed && toggleLevel(level)}
            add={{ id: `add-spell-${level}`, label: `Adicionar em ${levelName(level)}`, onClick: () => open(`spell:new:${level}`) }}
            extra={
              pool && (
                <div className="flex items-center gap-1 pr-2">
                  {pool.total > 0 ? (
                    <Pips
                      label={`Espaços de ${level}º círculo`}
                      total={pool.total}
                      filled={remaining(pool.total, pool.used)}
                      words={{ filled: 'disponível, gastar', empty: 'gasto, recuperar' }}
                      onToggle={(available) => apply((current) => spendSlot(current, level, available ? 1 : -1))}
                    />
                  ) : (
                    <span className="text-label text-text-muted">sem espaços</span>
                  )}
                  <IconButton
                    id={`edit-slots-${level}`}
                    aria-label={`Mudar o total de espaços de ${level}º círculo`}
                    onClick={() => open(`slots:${level}`)}
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                  </IconButton>
                </div>
              )
            }
          >
            {key === `slots:${level}` && <SlotTotalEditor level={level} onDone={done} />}

            {list.length > 0 && (
              <div
                aria-hidden="true"
                className={`grid gap-2 border-b border-border-soft py-1 pr-13 pl-4 text-caption text-text-muted uppercase ${SPELL_COLUMNS}`}
              >
                <span>Nome</span>
                <span className="hidden @min-[900px]:block">Tempo</span>
                <span className="hidden @min-[900px]:block">Duração</span>
                <span>Alcance</span>
                <span>Acerto/CD</span>
                <span>Efeito</span>
              </div>
            )}

            {isDraft && (
              <Draft create={() => ({ ...newSpell(newId(), sheet.settings.defaultRules, firstCaster), level })}>
                {(draft) => <SpellEditor base={draft} isNew onDone={done} />}
              </Draft>
            )}

            <ul>
              {list.map((spell) =>
                key === `spell:${spell.id}` ? (
                  <li key={spell.id}>
                    <SpellEditor base={spell} isNew={false} onDone={done} />
                  </li>
                ) : (
                  <SpellRow
                    key={spell.id}
                    sheet={sheet}
                    spell={spell}
                    expanded={expanded.has(spell.id)}
                    onToggle={() => toggleRow(spell.id)}
                    onEdit={() => open(`spell:${spell.id}`)}
                    onPrepare={(on) => apply((current) => setPrepared(current, spell.id, on))}
                  />
                ),
              )}
            </ul>

            {all.length === 0 && !isDraft && (
              <EmptyList action="Adicionar magia" onAction={() => open(`spell:new:${level}`)}>
                Nenhuma magia de {levelName(level)}.
              </EmptyList>
            )}
          </Section>
        )
      })}

      {!narrowed && (
        <section aria-labelledby="pact-title" className="border-b border-border">
          <div className="flex items-center justify-between gap-2 border-b border-border-soft bg-surface-sunken px-4">
            <h2 id="pact-title" className="flex min-h-12 items-center gap-2">
              <span className="font-display text-short text-title">Magia de pacto</span>
              {pact && <span className="text-label text-text-muted">{pact.level}º círculo</span>}
            </h2>
            {pact && kind !== 'pact' && (
              <div className="flex items-center gap-1">
                <Pips
                  label="Espaços de pacto"
                  total={pact.total}
                  filled={remaining(pact.total, pact.used)}
                  words={{ filled: 'disponível, gastar', empty: 'gasto, recuperar' }}
                  onToggle={(available) => apply((current) => spendSlot(current, 'pact', available ? 1 : -1))}
                />
                <IconButton id="edit-pact" aria-label="Editar os espaços de pacto" onClick={() => open('pact:edit')}>
                  <Pencil className="size-4" aria-hidden="true" />
                </IconButton>
              </div>
            )}
          </div>
          {kind === 'pact' ? (
            <PactEditor onDone={done} />
          ) : pact ? (
            <p className="p-4 text-data text-text-muted">Espaços separados, que voltam no descanso curto.</p>
          ) : (
            <EmptyList action="Adicionar espaços de pacto" actionId="add-pact" onAction={() => open('pact:edit')}>
              Sem magia de pacto. Use para espaços separados, que voltam no descanso curto.
            </EmptyList>
          )}
        </section>
      )}

      {firstHidden && !narrowed && (
        <div className="px-4 py-3">
          <Button onClick={() => open(`slots:${firstHidden}`)}>+ Espaços de {firstHidden}º círculo</Button>
        </div>
      )}

      <FreeText
        title="Observações"
        placeholder="Regras da casa, itens que conjuram, lembretes sobre as magias"
        value={spellcasting.notes}
        onChange={(text) => apply((current) => setNotes(current, text))}
      />
    </div>
  )
}
