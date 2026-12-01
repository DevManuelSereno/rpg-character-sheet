'use client'

import Link from 'next/link'
import { useEffect, useRef, type MouseEvent } from 'react'
import { Button } from '../../../../components/ui/button'
import type { CharacterSummary } from '../../services/character-service'
import { EditedAgo } from './edited-ago'

type Props = {
  character: CharacterSummary
  highlighted: boolean
  confirming: boolean
  busy: boolean
  onDuplicate: () => void
  onAskDelete: () => void
  onKeep: () => void
  onDelete: () => void
}

export function CharacterCard({ character, highlighted, confirming, busy, onDuplicate, onAskDelete, onKeep, onDelete }: Props) {
  const { id, name, classes, level, species, updatedAt } = character
  const deleteButton = useRef<HTMLButtonElement>(null)
  const confirmButton = useRef<HTMLButtonElement>(null)
  // o foco só acompanha a troca de botões quando é este card que a pediu: a confirmação também some quando a pessoa
  // mexe na busca ou no filtro, e aí o foco não pode ser puxado para cá
  const returnFocus = useRef(false)
  // o botão clicado fica desabilitado durante a operação, o que tira o foco dele; se a operação falhar, ele volta
  const origin = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (confirming) confirmButton.current?.focus()
    else if (returnFocus.current) {
      returnFocus.current = false
      deleteButton.current?.focus()
    }
  }, [confirming])

  useEffect(() => {
    if (!busy && origin.current?.isConnected && document.activeElement === document.body) origin.current.focus()
  }, [busy])

  const keep = () => {
    returnFocus.current = true
    onKeep()
  }
  const remember = (event: MouseEvent<HTMLElement>) => {
    origin.current = event.currentTarget
  }

  return (
    <li
      onKeyDown={(event) => {
        if (event.key === 'Escape' && confirming) keep()
      }}
      className={`flex flex-col gap-3 rounded-md border bg-surface p-4 shadow-panel ${highlighted ? 'border-title' : 'border-border-soft'}`}
    >
      <Link
        id={`open-${id}`}
        data-card-open
        href={`/characters/${id}`}
        className="flex min-w-0 flex-col gap-0.5 rounded-sm hover:text-title"
      >
        <span className="font-display text-panel break-words text-title">{name}</span>
        <span className="text-data">
          {classes || 'Sem classe'} {level} · {species || 'Sem espécie'}
        </span>
        <EditedAgo iso={updatedAt} />
      </Link>

      <div className="flex flex-wrap items-center gap-2">
        {confirming ? (
          <>
            <span className="min-w-0 flex-1 text-data">
              Excluir <b className="font-semibold">{name}</b>? A ficha se perde, sem como desfazer.
            </span>
            <Button
              ref={confirmButton}
              variant="danger"
              disabled={busy}
              onClick={(event) => {
                remember(event)
                onDelete()
              }}
            >
              {busy ? 'Excluindo…' : 'Excluir'}
            </Button>
            <Button variant="ghost" disabled={busy} onClick={keep}>
              Manter
            </Button>
          </>
        ) : (
          <>
            <Button
              disabled={busy}
              onClick={(event) => {
                remember(event)
                onDuplicate()
              }}
              aria-label={`Duplicar ${name}`}
            >
              {busy ? 'Duplicando…' : 'Duplicar'}
            </Button>
            <Button ref={deleteButton} variant="ghost" disabled={busy} onClick={onAskDelete} aria-label={`Excluir ${name}`}>
              Excluir
            </Button>
          </>
        )}
      </div>
    </li>
  )
}
