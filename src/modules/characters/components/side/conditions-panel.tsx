'use client'

import { Minus, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../../components/ui/button'
import { EmptyState } from '../../../../components/ui/empty-state'
import { SelectField } from '../../../../components/ui/field'
import { IconButton } from '../../../../components/ui/icon-button'
import { Panel } from '../../../../components/ui/panel'
import { Tag, TagButton } from '../../../../components/ui/tags'
import { setConditions, setExhaustion } from '../../actions/traits'
import { CONDITION_LABELS } from '../../labels'
import { ConditionSchema, type Condition } from '../../schema/story'
import { useSheet } from '../../state/sheet-provider'

const ADD = 'add-condition'
const focusById = (id: string) => document.getElementById(id)?.focus()
// fora do componente para o React chamar só quando a lista aparece, sem puxar o foco a cada redesenho
const focusOnMount = (node: HTMLSelectElement | null) => node?.focus()

export function ConditionsPanel() {
  const { sheet, apply } = useSheet()
  const { conditions, exhaustion } = sheet.traits
  const [adding, setAdding] = useState(false)
  const [choice, setChoice] = useState('')

  // a exaustão é um número à parte, mas se escolhe na mesma lista
  const options: (readonly [string, string])[] = [
    ...ConditionSchema.options
      .filter((condition) => !conditions.includes(condition))
      .map((condition) => [condition, CONDITION_LABELS[condition]] as const),
    ...(exhaustion === 0 ? [['exhaustion', 'Exaustão'] as const] : []),
  ].sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'))
  const selected = options.some(([value]) => value === choice) ? choice : options[0]?.[0]

  function close() {
    setAdding(false)
    focusById(ADD)
  }

  function include() {
    if (selected === 'exhaustion') apply((current) => setExhaustion(current, 1))
    else if (selected) apply((current) => setConditions(current, [...current.traits.conditions, selected as Condition]))
    close()
  }

  /** o botão some com a etiqueta: o foco vai para o "+" */
  function remove(change: Parameters<typeof apply>[0]) {
    focusById(ADD)
    apply(change)
  }

  return (
    <Panel
      title="Condições"
      aside={
        <IconButton
          id={ADD}
          aria-label="Adicionar condição"
          aria-expanded={adding}
          onClick={() => setAdding(!adding)}
        >
          <Plus className="size-4" aria-hidden="true" />
        </IconButton>
      }
    >
      <div
        className="flex flex-col gap-3"
        onKeyDown={(event) => {
          if (!adding || event.key !== 'Escape') return
          event.preventDefault()
          close()
        }}
      >
        {adding && options.length > 0 && (
          <form
            className="flex items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              include()
            }}
          >
            <div className="min-w-0 flex-1">
              <SelectField
                ref={focusOnMount}
                label="Condição"
                value={selected}
                options={options}
                onChange={(event) => setChoice(event.target.value)}
              />
            </div>
            <Button type="submit">Incluir</Button>
          </form>
        )}

        {conditions.length === 0 && exhaustion === 0 ? (
          <EmptyState>Nenhuma condição.</EmptyState>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {conditions.map((condition) => (
              <Tag key={condition}>
                {CONDITION_LABELS[condition]}
                <TagButton
                  aria-label={`Remover ${CONDITION_LABELS[condition]}`}
                  onClick={() =>
                    remove((current) =>
                      setConditions(current, current.traits.conditions.filter((other) => other !== condition)),
                    )
                  }
                >
                  <X className="size-3" aria-hidden="true" />
                </TagButton>
              </Tag>
            ))}
            {exhaustion > 0 && (
              <Tag>
                Exaustão {exhaustion}
                {/* `aria-disabled` em vez de `disabled`: no limite o botão não perde o foco */}
                <TagButton
                  aria-label="Menos um nível de exaustão"
                  aria-disabled={exhaustion <= 1}
                  onClick={() => exhaustion > 1 && apply((current) => setExhaustion(current, exhaustion - 1))}
                >
                  <Minus className="size-3" aria-hidden="true" />
                </TagButton>
                <TagButton
                  aria-label="Mais um nível de exaustão"
                  aria-disabled={exhaustion >= 6}
                  onClick={() => exhaustion < 6 && apply((current) => setExhaustion(current, exhaustion + 1))}
                >
                  <Plus className="size-3" aria-hidden="true" />
                </TagButton>
                <TagButton
                  aria-label="Remover Exaustão"
                  onClick={() => remove((current) => setExhaustion(current, 0))}
                >
                  <X className="size-3" aria-hidden="true" />
                </TagButton>
              </Tag>
            )}
          </ul>
        )}
      </div>
    </Panel>
  )
}
