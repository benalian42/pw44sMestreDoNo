import type { ChangeEvent } from 'react';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';

interface FormFieldProps {
  id: string;
  label: string;
  type: 'text' | 'email' | 'password';
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onBlur?: () => void;
  error?: string;
}

function FormField({ id, label, type, value, onChange, onBlur, error }: FormFieldProps) {
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      {type === 'password' ? (
        <Password
          inputId={id}
          name={id}
          value={value}
          onChange={onChange}
          feedback={false}
          invalid={Boolean(error)}
          className="w-full"
          inputClassName="w-full"
        />
      ) : (
        <InputText
          type={type}
          id={id}
          name={id}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          invalid={Boolean(error)}
          className="w-full"
        />
      )}
      {error && <p className="error-message p-error">{error}</p>}
    </div>
  );
}

export default FormField;
