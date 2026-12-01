import { useState, type ReactNode } from 'react'

/** um rascunho guarda o registro novo enquanto o editor está aberto */
export function Draft<T>({ create, children }: { create: () => T; children: (record: T) => ReactNode }) {
  const [record] = useState(create)
  return children(record)
}
