'use client'

import { useSyncExternalStore } from 'react'
import { editedAgo } from '../../dashboard/list'

const noSubscription = () => () => {}

/**
 * "Editada há…" depende do relógio e do fuso de quem lê. O servidor desenha sem o texto e o navegador o preenche,
 * senão os dois calculariam "hoje" e "ontem" de forma diferente e a hidratação acusaria a diferença.
 */
export function EditedAgo({ iso }: { iso: string }) {
  const text = useSyncExternalStore(noSubscription, () => editedAgo(iso), () => '')
  return <span className="block min-h-[1.3em] text-label text-text-muted">{text && `Editada ${text}`}</span>
}
