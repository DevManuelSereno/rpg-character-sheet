'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Plus, TriangleAlert } from 'lucide-react'
import { buttonClass } from '../../../../components/ui/button'
import { EmptyList } from '../../../../components/ui/empty-state'
import { SelectField, TextField } from '../../../../components/ui/field'
import { Skeleton } from '../../../../components/ui/skeleton'
import {
  DEFAULT_FILTER,
  SORT_LABELS,
  classOptions,
  visibleCharacters,
  type ListFilter,
  type SortKey,
} from '../../dashboard/list'
import { browserCharacterService } from '../../services/browser-services'
import type { CharacterSummary } from '../../services/character-service'
import { CharacterCard } from './character-card'

const SORT_OPTIONS = (Object.keys(SORT_LABELS) as SortKey[]).map((key) => [key, SORT_LABELS[key]] as const)

/** `initial` é a lista lida no servidor; `null` quando a leitura falhou */
export function Dashboard({ initial }: { initial: CharacterSummary[] | null }) {
  const router = useRouter()
  const [service] = useState(browserCharacterService)
  const [items, setItems] = useState(initial)
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState<ListFilter>(DEFAULT_FILTER)
  const [confirming, setConfirming] = useState<string | null>(null)
  const [working, setWorking] = useState<string | null>(null)
  const [fresh, setFresh] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [problem, setProblem] = useState('')

  // o foco vai para o card novo, que a lista mostra no topo
  useEffect(() => {
    if (fresh) document.getElementById(`open-${fresh}`)?.focus()
  }, [fresh])

  async function reload() {
    setLoading(true)
    const result = await service.list()
    setItems(result.ok ? result.value : null)
    setLoading(false)
    return result.ok ? result.value : null
  }

  async function duplicate(character: CharacterSummary) {
    setWorking(character.id)
    setProblem('')
    const result = await service.duplicate(character.id)
    if (!result.ok) {
      setWorking(null)
      setProblem(`Não foi possível duplicar ${character.name}. Tente de novo.`)
      return
    }
    // a cópia aparece no topo, sem busca nem filtro escondendo
    setFilter(DEFAULT_FILTER)
    setFresh(result.value.id)
    setMessage(`${character.name} (cópia) foi criado.`)
    await reload()
    setWorking(null)
  }

  async function remove(character: CharacterSummary) {
    setWorking(character.id)
    setProblem('')
    const result = await service.remove(character.id)
    if (!result.ok) {
      setWorking(null)
      setProblem(`Não foi possível excluir ${character.name}. Tente de novo.`)
      return
    }
    setConfirming(null)
    setFresh(null)
    // a exclusão valeu mesmo que a lista não recarregue: a mensagem vem antes
    setMessage(`${character.name} foi excluído.`)
    const next = await reload()
    setWorking(null)
    if (!next) return
    // um filtro de classe que ninguém mais tem não pode deixar a lista vazia sem explicação
    if (filter.className && !classOptions(next).includes(filter.className)) setFilter({ ...filter, className: '' })
    requestAnimationFrame(() => {
      const target = document.querySelector<HTMLElement>('[data-card-open]') ?? document.getElementById('new-character')
      target?.focus()
    })
  }

  const visible = items ? visibleCharacters(items, filter) : []
  const empty = items !== null && items.length === 0

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-page text-title">Personagens</h1>
        <Link id="new-character" href="/characters/new" className={buttonClass('primary')}>
          <Plus className="size-4" aria-hidden="true" />
          Novo personagem
        </Link>
      </div>

      {items && !empty && (
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_200px_200px]">
          <TextField
            label="Buscar"
            type="search"
            placeholder="Nome"
            value={filter.query}
            onChange={(event) => {
              setFilter({ ...filter, query: event.target.value })
              setConfirming(null)
            }}
          />
          <SelectField
            label="Classe"
            value={filter.className}
            options={[['', 'Todas'], ...classOptions(items).map((name) => [name, name] as const)]}
            onChange={(event) => {
              setFilter({ ...filter, className: event.target.value })
              setConfirming(null)
            }}
          />
          <SelectField
            label="Ordem"
            value={filter.sort}
            options={SORT_OPTIONS}
            onChange={(event) => {
              setFilter({ ...filter, sort: event.target.value as SortKey })
              setConfirming(null)
            }}
          />
        </div>
      )}

      <div role="status" className="min-h-5 text-data text-save-ok">
        {message}
      </div>
      <div role="alert">
        {problem && (
          <p className="flex items-start gap-2 text-data text-damage">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {problem}
          </p>
        )}
      </div>

      {loading ? (
        <ul aria-busy="true" aria-label="Carregando personagens" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((slot) => (
            <li key={slot}>
              <Skeleton className="h-32" />
            </li>
          ))}
        </ul>
      ) : items === null ? (
        <div role="alert" className="rounded-md border border-border-soft bg-surface">
          <EmptyList action="Tentar de novo" onAction={() => void reload()}>
            Não foi possível carregar os personagens. Confira a conexão.
          </EmptyList>
        </div>
      ) : empty ? (
        <div className="rounded-md border border-border-soft bg-surface">
          <EmptyList action="Criar o primeiro personagem" onAction={() => router.push('/characters/new')}>
            Nenhum personagem ainda. As suas fichas aparecem aqui.
          </EmptyList>
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-md border border-border-soft bg-surface">
          <EmptyList action="Limpar busca e filtro" onAction={() => setFilter(DEFAULT_FILTER)}>
            Nenhum personagem com essa busca ou esse filtro.
          </EmptyList>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((character) => (
            <CharacterCard
              key={character.id}
              character={character}
              highlighted={fresh === character.id}
              confirming={confirming === character.id}
              busy={working === character.id}
              onDuplicate={() => void duplicate(character)}
              onAskDelete={() => {
                setConfirming(character.id)
                setMessage('')
                setProblem('')
              }}
              onKeep={() => setConfirming(null)}
              onDelete={() => void remove(character)}
            />
          ))}
        </ul>
      )}
    </main>
  )
}
