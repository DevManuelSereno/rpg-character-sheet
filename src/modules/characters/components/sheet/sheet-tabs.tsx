import { Tabs } from '../../../../components/ui/tabs'

const TABS = [
  { id: 'combat', label: 'Combate', soon: 'Os ataques, as ações e a maestria de armas aparecem aqui.' },
  { id: 'spells', label: 'Magias', soon: 'A conjuração, os truques e os círculos aparecem aqui.' },
  { id: 'inventory', label: 'Inventário', soon: 'As moedas, a carga e o equipamento aparecem aqui.' },
  { id: 'features', label: 'Características', soon: 'As características de classe, espécie e talentos aparecem aqui.' },
  { id: 'notes', label: 'Anotações', soon: 'As anotações por categoria aparecem aqui.' },
  { id: 'about', label: 'Sobre', soon: 'A aparência, a personalidade e a história aparecem aqui.' },
]

export function SheetTabs() {
  return (
    <div className="rounded-md border border-border-soft bg-surface shadow-panel">
      <Tabs
        label="Seções da ficha"
        tabs={TABS.map((tab) => ({
          id: tab.id,
          label: tab.label,
          content: (
            <div className="px-4 py-12 text-center">
              <p className="font-display text-short text-title">Em breve</p>
              <p className="mt-1 text-data text-text-muted">{tab.soon}</p>
            </div>
          ),
        }))}
      />
    </div>
  )
}
