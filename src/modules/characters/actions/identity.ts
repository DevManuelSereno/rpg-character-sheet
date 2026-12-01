import type { CharacterSheet } from '../schema/sheet'

export const toggleInspiration = (sheet: CharacterSheet): CharacterSheet => ({
  ...sheet,
  identity: { ...sheet.identity, inspiration: !sheet.identity.inspiration },
})
