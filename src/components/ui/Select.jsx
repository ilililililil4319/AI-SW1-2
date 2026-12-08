// Select — 고르기 상자. options: 문자열 배열 또는 { value, label } 배열, placeholder: 맨 위 빈 선택지
import { useId } from 'react';
import Field from './Field.jsx';

export default function Select({ label, error, hint, options, placeholder, ...rest }) {
  const id = useId();
  const items = options.map((option) => (typeof option === 'string' ? { value: option, label: option } : option));
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <select id={id} className="input" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...rest}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {items.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </Field>
  );
}
