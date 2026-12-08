// Textarea — 여러 줄 입력칸. Input과 같은 props + rows
import { useId } from 'react';
import Field from './Field.jsx';

export default function Textarea({ label, error, hint, rows = 8, ...rest }) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <textarea id={id} className="input" rows={rows} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...rest} />
    </Field>
  );
}
