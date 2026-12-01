import { useId, type ComponentProps, type ReactNode } from 'react'

const CONTROL =
  'w-full rounded-sm border border-border-control bg-surface-raised px-2 text-data text-text aria-invalid:border-damage'

type Control = { id: string; 'aria-invalid': boolean; 'aria-describedby': string | undefined }

function Field({ label, error, children }: { label: string; error?: string; children: (control: Control) => ReactNode }) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-label text-text-muted">
        {label}
      </label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': error ? errorId : undefined })}
      {error && (
        <span id={errorId} className="text-label text-damage">
          {error}
        </span>
      )}
    </div>
  )
}

type Labelled = { label: string; error?: string }

export function TextField({ label, error, ...props }: Labelled & ComponentProps<'input'>) {
  return (
    <Field label={label} error={error}>
      {(control) => <input {...control} {...props} className={`h-9 ${CONTROL}`} />}
    </Field>
  )
}

export function TextArea({ label, error, ...props }: Labelled & ComponentProps<'textarea'>) {
  return (
    <Field label={label} error={error}>
      {(control) => <textarea rows={3} {...control} {...props} className={`resize-y py-1.5 ${CONTROL}`} />}
    </Field>
  )
}

export function SelectField({
  label,
  error,
  options,
  ...props
}: Labelled & ComponentProps<'select'> & { options: readonly (readonly [value: string, text: string])[] }) {
  return (
    <Field label={label} error={error}>
      {(control) => (
        <select {...control} {...props} className={`h-9 ${CONTROL}`}>
          {options.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}

export function CheckField({ label, ...props }: { label: string } & ComponentProps<'input'>) {
  return (
    <label className="flex h-9 items-center gap-2 self-end text-data">
      <input type="checkbox" {...props} className="size-4 accent-title" />
      {label}
    </label>
  )
}
