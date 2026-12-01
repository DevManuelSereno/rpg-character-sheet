'use client'

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

type Tab = { id: string; label: string; content: ReactNode }

/** padrão ARIA: setas, Home e End movem e já selecionam */
export function Tabs({ label, tabs }: { label: string; tabs: Tab[] }) {
  const [selected, setSelected] = useState(0)
  const prefix = useId()
  const buttons = useRef<(HTMLButtonElement | null)[]>([])

  function onKeyDown(event: KeyboardEvent, index: number) {
    const target = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key]
    if (target === undefined) return
    event.preventDefault()
    const next = (target + tabs.length) % tabs.length
    setSelected(next)
    buttons.current[next]?.focus()
  }

  return (
    <>
      {/* abaixo de 1280 px o recuo encolhe, para as seis abas caberem numa linha */}
      <div role="tablist" aria-label={label} className="flex flex-wrap gap-1 border-b border-border px-2 xl:px-3">
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(node) => {
              buttons.current[index] = node
            }}
            type="button"
            role="tab"
            id={`${prefix}-tab-${tab.id}`}
            aria-controls={`${prefix}-panel-${tab.id}`}
            aria-selected={index === selected}
            tabIndex={index === selected ? 0 : -1}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className="relative px-2 pt-2 pb-2.5 xl:px-3 font-display text-short text-text-muted transition-colors hover:text-text aria-selected:text-title aria-selected:after:absolute aria-selected:after:inset-x-2 aria-selected:after:-bottom-px aria-selected:after:h-[3px] aria-selected:after:bg-accent aria-selected:after:[clip-path:polygon(4px_0,calc(100%-4px)_0,100%_100%,0_100%)] aria-selected:after:content-['']"
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, index) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${prefix}-panel-${tab.id}`}
          aria-labelledby={`${prefix}-tab-${tab.id}`}
          hidden={index !== selected}
          tabIndex={0}
        >
          {tab.content}
        </div>
      ))}
    </>
  )
}
