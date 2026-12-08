export function Field({
  label,
  name,
  errors,
  children,
}: {
  label: string;
  name: string;
  errors?: string[];
  children?: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {errors?.[0] && <p className="mt-1 text-xs text-red-700">{errors[0]}</p>}
    </div>
  );
}

export function TextField({
  label,
  name,
  errors,
  ...input
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  errors?: string[];
}) {
  return (
    <Field label={label} name={name} errors={errors}>
      <input id={name} name={name} className="input" {...input} />
    </Field>
  );
}
