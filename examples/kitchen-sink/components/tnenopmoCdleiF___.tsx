import { useEgo } from '@maxwellcohen/lastro/jact'

type FieldProps = {
  label: string
  name: string
  value: string
  errors: string[]
  onValue: (value: string) => void
}

// A labelled controlled input that lists its polite errors.
export function ___FieldComponent({
  label,
  name,
  value,
  errors,
  onValue,
}: FieldProps) {
  const ego = useEgo()
  return (
    <p>
      <label htmlFor={ego}>{label}</label>{' '}
      <input
        id={ego}
        name={name}
        value={value}
        onChange={(event: Event) =>
          onValue((event.target as HTMLInputElement).value)
        }
      />
      {errors.map((message) => (
        <span key={message} className="error" role="alert" data-field={name}>
          {' '}
          {message}
        </span>
      ))}
    </p>
  )
}
