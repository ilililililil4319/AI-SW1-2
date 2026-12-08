// Input — 한 줄 입력칸. props: label, error, hint + 일반 input 속성(name, value, onChange …)
import { useId } from 'react';
import Field from './Field.jsx';

export default function Input({ label, error, hint, ...rest }) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <input id={id} className="input" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...rest} />
    </Field>
  );
}
