import type { InputHTMLAttributes } from "react";
import { Icon, type IconName } from "./icons";

const field =
  "w-full rounded-sm bg-surface border border-border px-3 py-2.5 text-sm text-body placeholder:text-muted transition-colors duration-150 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-50 disabled:cursor-not-allowed";

const errorField = "border-danger text-danger";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: IconName;
  rightIcon?: IconName;
  fullWidth?: boolean;
}

export const Input = ({
  label,
  hint,
  error,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = "",
  id,
  ...props
}: InputProps) => {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
  const errorId = error ? `${inputId}-error` : undefined;
  const hintId = hint ? `${inputId}-hint` : undefined;

  return (
    <div className={fullWidth ? "w-full" : ""}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-heading">
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted">
            <Icon name={leftIcon} size={18} />
          </div>
        )}
        <input
          id={inputId}
          className={`${field} ${leftIcon ? "pl-10" : ""} ${rightIcon ? "pr-10" : ""} ${
            error ? errorField : ""
          } ${className}`}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          {...props}
        />
        {rightIcon && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-muted">
            <Icon name={rightIcon} size={18} />
          </div>
        )}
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

Input.displayName = "Input";
