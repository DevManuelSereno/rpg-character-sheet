import { z } from 'zod'
import { AttackSchema, FeatureSchema, MasterySchema, ResourceSchema } from './combat'
import { RulesSchema } from './common'
import { IdentitySchema } from './identity'
import { InventorySchema } from './inventory'
import { SpellcastingSchema } from './spells'
import { AbilitiesSchema, CombatSchema, SkillsSchema } from './stats'
import { StorySchema, TraitsSchema } from './story'

export const SCHEMA_VERSION = 1

export const SettingsSchema = z.strictObject({
  distanceUnit: z.enum(['m', 'ft', 'sq']),
  weightUnit: z.enum(['kg', 'lb']),
  defaultRules: RulesSchema,
  showStandardActions: z.boolean(),
})
export type DistanceUnit = z.infer<typeof SettingsSchema>['distanceUnit']
export type WeightUnit = z.infer<typeof SettingsSchema>['weightUnit']

const SheetShape = z.strictObject({
  schemaVersion: z.literal(SCHEMA_VERSION),
  identity: IdentitySchema,
  abilities: AbilitiesSchema,
  skills: SkillsSchema,
  combat: CombatSchema,
  attacks: z.array(AttackSchema),
  features: z.array(FeatureSchema),
  resources: z.array(ResourceSchema),
  mastery: MasterySchema,
  spellcasting: SpellcastingSchema,
  inventory: InventorySchema,
  story: StorySchema,
  traits: TraitsSchema,
  settings: SettingsSchema,
})
export type CharacterSheet = z.infer<typeof SheetShape>

/** as listas em que se procura um registro pelo id */
const listsById = (sheet: CharacterSheet): [path: string[], list: { id: string }[]][] => [
  [['identity', 'classes'], sheet.identity.classes],
  [['attacks'], sheet.attacks],
  [['features'], sheet.features],
  [['resources'], sheet.resources],
  [['mastery', 'items'], sheet.mastery.items],
  [['spellcasting', 'spells'], sheet.spellcasting.spells],
  [['inventory', 'items'], sheet.inventory.items],
  [['story', 'noteCategories'], sheet.story.noteCategories],
  [['story', 'notes'], sheet.story.notes],
  [['traits', 'senses'], sheet.traits.senses],
  [['traits', 'tools'], sheet.traits.tools],
]

/** o conteúdo de `sheet_data`. Referência a um id que não existe é aceita: quem lê trata como "nenhum". */
export const CharacterSheetSchema = SheetShape.superRefine((sheet, context) => {
  for (const [path, list] of listsById(sheet)) {
    const seen = new Set<string>()
    list.forEach(({ id }, index) => {
      if (seen.has(id)) context.addIssue({ code: 'custom', path: [...path, index, 'id'], message: 'Duplicate id' })
      seen.add(id)
    })
  }
})

export type ParseResult =
  | { ok: true; sheet: CharacterSheet }
  | { ok: false; issues: { path: string; message: string }[] }

export function parseSheet(data: unknown): ParseResult {
  const result = CharacterSheetSchema.safeParse(data)
  if (result.success) return { ok: true, sheet: result.data }
  return {
    ok: false,
    issues: result.error.issues.map((issue) => ({ path: issue.path.map(String).join('.'), message: issue.message })),
  }
}
