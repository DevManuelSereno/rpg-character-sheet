import { Tabs } from '../../../../components/ui/tabs'
import { AboutTab } from '../about/about-tab'
import { CombatTab } from '../combat/combat-tab'
import { FeaturesTab } from '../features/features-tab'
import { InventoryTab } from '../inventory/inventory-tab'
import { NotesTab } from '../notes/notes-tab'
import { SpellsTab } from '../spells/spells-tab'

export function SheetTabs() {
  return (
    <div className="rounded-md border border-border-soft bg-surface shadow-panel">
      <Tabs
        label="Seções da ficha"
        tabs={[
          { id: 'combat', label: 'Combate', content: <CombatTab /> },
          { id: 'spells', label: 'Magias', content: <SpellsTab /> },
          { id: 'inventory', label: 'Inventário', content: <InventoryTab /> },
          { id: 'features', label: 'Características', content: <FeaturesTab /> },
          { id: 'notes', label: 'Anotações', content: <NotesTab /> },
          { id: 'about', label: 'Sobre', content: <AboutTab /> },
        ]}
      />
    </div>
  )
}
