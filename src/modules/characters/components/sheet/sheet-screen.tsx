import type { CharacterSheet } from '../../schema/sheet'
import { AbilityMedallions } from '../header/ability-medallions'
import { DefensePanel } from '../header/defense-panel'
import { HitPointsCard } from '../header/hit-points-card'
import { IdentityCard } from '../header/identity-card'
import { ConditionsPanel } from '../side/conditions-panel'
import { DefensesPanel } from '../side/defenses-panel'
import { ProficienciesPanel } from '../side/proficiencies-panel'
import { ResourcesPanel } from '../side/resources-panel'
import { SensesPanel } from '../side/senses-panel'
import { SkillsPanel } from '../side/skills-panel'
import { ToolsPanel } from '../side/tools-panel'
import { AppBar } from './app-bar'
import { Columns } from './columns'
import { SheetTabs } from './sheet-tabs'

export function SheetScreen({ sheet }: { sheet: CharacterSheet }) {
  return (
    <>
      <AppBar />
      <main className="flex flex-col gap-4 px-6 pt-4 pb-6">
        <div className="grid grid-cols-[minmax(0,1fr)_400px] gap-4 wide:grid-cols-[minmax(0,1fr)_460px]">
          <IdentityCard sheet={sheet} />
          <HitPointsCard sheet={sheet} />
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_250px] gap-4 wide:grid-cols-[minmax(0,1fr)_260px]">
          <AbilityMedallions sheet={sheet} />
          <DefensePanel sheet={sheet} />
        </div>
        <Columns
          left={
            <>
              <SkillsPanel sheet={sheet} />
              <ToolsPanel sheet={sheet} />
              <ProficienciesPanel sheet={sheet} />
            </>
          }
          center={<SheetTabs />}
          right={
            <>
              <ResourcesPanel sheet={sheet} />
              <DefensesPanel sheet={sheet} />
              <ConditionsPanel sheet={sheet} />
              <SensesPanel sheet={sheet} />
            </>
          }
        />
      </main>
    </>
  )
}
