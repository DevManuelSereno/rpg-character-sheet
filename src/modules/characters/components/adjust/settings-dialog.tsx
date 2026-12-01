'use client'

import { useState } from 'react'
import { CheckField, SelectField } from '../../../../components/ui/field'
import { updateSettings } from '../../actions/adjustments'
import { DISTANCE_UNIT_LABELS, RULES_LABELS, WEIGHT_UNIT_LABELS } from '../../labels'
import type { CharacterSheet } from '../../schema/sheet'
import { useSheet } from '../../state/sheet-provider'
import { AdjustDialog, Block, FIELD_GRID } from './adjust-dialog'

type Settings = CharacterSheet['settings']

export function SettingsDialog({ onClose }: { onClose: () => void }) {
  const { sheet, apply } = useSheet()
  const [form, setForm] = useState(sheet.settings)
  const set = <K extends keyof Settings>(field: K, value: Settings[K]) =>
    setForm((current) => ({ ...current, [field]: value }))

  return (
    <AdjustDialog
      title="Configurações da ficha"
      onApply={() => {
        if (apply((current) => updateSettings(current, form))) onClose()
      }}
      onClose={onClose}
    >
      <Block legend="Unidades">
        <div className={FIELD_GRID}>
          <SelectField
            label="Distância"
            value={form.distanceUnit}
            options={Object.entries(DISTANCE_UNIT_LABELS)}
            onChange={(e) => set('distanceUnit', e.target.value as Settings['distanceUnit'])}
          />
          <SelectField
            label="Peso"
            value={form.weightUnit}
            options={Object.entries(WEIGHT_UNIT_LABELS)}
            onChange={(e) => set('weightUnit', e.target.value as Settings['weightUnit'])}
          />
        </div>
      </Block>
      <Block legend="Ficha">
        <SelectField
          label="Regras padrão de itens novos"
          value={form.defaultRules}
          options={Object.entries(RULES_LABELS)}
          onChange={(e) => set('defaultRules', e.target.value as Settings['defaultRules'])}
        />
        <CheckField
          label="Mostrar as ações padrão no Combate"
          checked={form.showStandardActions}
          onChange={(e) => set('showStandardActions', e.target.checked)}
        />
      </Block>
    </AdjustDialog>
  )
}
