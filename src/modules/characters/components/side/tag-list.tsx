import { TagAdder } from '../../../../components/ui/tag-adder'
import { TagGroup } from '../../../../components/ui/tags'
import { addTag, removeTag, tagsOf, type TagList as List } from '../../actions/traits'
import { useSheet } from '../../state/sheet-provider'

type Props = { list: List; label: string; editing: boolean; suggestions?: string; autoFocus?: boolean }

/** um grupo de etiquetas das defesas ou das proficiências */
export function TagList({ list, label, editing, suggestions, autoFocus }: Props) {
  const { sheet, apply } = useSheet()
  const inputId = `add-${list}`

  return (
    <TagGroup
      label={label}
      items={tagsOf(sheet, list)}
      onRemove={
        editing
          ? (index) => {
              // o botão some com a etiqueta: o foco vai para o campo do grupo
              document.getElementById(inputId)?.focus()
              apply((current) => removeTag(current, list, index))
            }
          : undefined
      }
    >
      {editing && (
        <TagAdder
          id={inputId}
          label={`Adicionar em ${label}`}
          suggestions={suggestions}
          autoFocus={autoFocus}
          onAdd={(text) => {
            apply((current) => addTag(current, list, text))
            return null
          }}
        />
      )}
    </TagGroup>
  )
}
