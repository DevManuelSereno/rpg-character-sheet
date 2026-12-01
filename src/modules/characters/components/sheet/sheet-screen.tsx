'use client'

import { useSheet } from '../../state/sheet-provider'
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
import { SettingsButton } from './settings-button'
import { SheetTabs } from './sheet-tabs'

export function SheetScreen() {
  const { sheet } = useSheet()

  return (
    <>
      <AppBar settings={<SettingsButton />} />
      {/* a folga embaixo é do indicador de salvamento, preso ao canto */}
      <main className="flex flex-col gap-4 px-6 pt-4 pb-20">
        <div className="grid grid-cols-[minmax(0,1fr)_400px] gap-4 wide:grid-cols-[minmax(0,1fr)_460px]">
          <IdentityCard />
          <HitPointsCard />
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_250px] gap-4 wide:grid-cols-[minmax(0,1fr)_260px]">
          <AbilityMedallions sheet={sheet} />
          <DefensePanel sheet={sheet} />
        </div>
        <Columns
          left={
            <>
              <SkillsPanel />
              <ToolsPanel />
              <ProficienciesPanel />
            </>
          }
          center={<SheetTabs />}
          right={
            <>
              <ResourcesPanel />
              <DefensesPanel />
              <ConditionsPanel />
              <SensesPanel />
            </>
          }
        />
      </main>
    </>
  )
}
