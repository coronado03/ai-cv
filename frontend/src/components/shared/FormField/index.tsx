import { InputHTMLAttributes, ReactNode } from "react";

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  labelExtra?: ReactNode;
}

export default function FormField({
  label,
  error,
  labelExtra,
  id,
  ...inputProps
}: FormFieldProps) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <label
          htmlFor={id}
          className="block text-sm font-medium text-foreground"
        >
          {label}
        </label>
        {labelExtra}
      </div>
      <input
        id={id}
        {...inputProps}
        className={`mt-1.5 block w-full rounded-lg border bg-surface px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/30 ${
          error
            ? "border-red-500/50 focus:border-red-500/50"
            : "border-border focus:border-accent/50"
        }`}
      />
      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  );
}
