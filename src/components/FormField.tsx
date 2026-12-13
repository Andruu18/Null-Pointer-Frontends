interface FormFieldProps {
  id: string
  label: string
  type?: string
  autoComplete: string
  maxLength?: number
  value: string
  error?: string
  hint?: string
  onChange: (value: string) => void
}

export default function FormField({
  id,
  label,
  type = 'text',
  autoComplete,
  maxLength,
  value,
  error,
  hint,
  onChange,
}: FormFieldProps) {
  const messageId = `${id}-message`

  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        autoComplete={autoComplete}
        maxLength={maxLength}
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? messageId : undefined}
      />
      {(error || hint) && (
        <span className={error ? 'field-error' : 'field-hint'} id={messageId}>
          {error || hint}
        </span>
      )}
    </div>
  )
}
