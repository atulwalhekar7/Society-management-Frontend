import type { SelectHTMLAttributes, OptionHTMLAttributes } from "react";
import { Icon } from "./icons";

export interface SelectOption extends OptionHTMLAttributes<HTMLOptionElement> {
  value: string;
  label: string;
  disabled?: boolean;
}

const field =
  "w-full rounded-sm bg-surface border border-border px-3 pr-10 py-2.5 text-sm text-body transition-colors duration-150 appearance-none focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-50 disabled:cursor-not-allowed";

const errorField = "border-danger text-danger";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
  fullWidth?: boolean;
}

export const Select = ({
  label,
  hint,
  error,
  options,
  placeholder,
  fullWidth = false,
  className = "",
  id,
  ...props
}: SelectProps) => {
  const selectId = id || label?.toLowerCase().replace(/\s+/g, "-");
  const errorId = error ? `${selectId}-error` : undefined;
  const hintId = hint ? `${selectId}-hint` : undefined;

  return (
    <div className={fullWidth ? "w-full" : ""}>
      {label && (
        <label htmlFor={selectId} className="mb-1.5 block text-sm font-medium text-heading">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          className={`${field} ${error ? errorField : ""} ${className}`}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} {...opt} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-muted">
          <Icon name="chevronDown" size={18} />
        </div>
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-danger" role="alert">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={hintId} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
};

Select.displayName = "Select";
