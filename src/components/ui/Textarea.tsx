import type { TextareaHTMLAttributes } from "react";

const field =
  "w-full rounded-sm bg-surface border border-border p-3 text-sm text-body placeholder:text-muted resize-none transition-colors duration-150 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-50 disabled:cursor-not-allowed";

const errorField = "border-danger text-danger";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  fullWidth?: boolean;
}

export const Textarea = ({
  label,
  hint,
  error,
  fullWidth = false,
  className = "",
  id,
  ...props
}: TextareaProps) => {
  const textareaId = id || label?.toLowerCase().replace(/\s+/g, "-");
  const errorId = error ? `${textareaId}-error` : undefined;
  const hintId = hint ? `${textareaId}-hint` : undefined;

  return (
    <div className={fullWidth ? "w-full" : ""}>
      {label && (
        <label htmlFor={textareaId} className="mb-1.5 block text-sm font-medium text-heading">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        className={`${field} ${error ? errorField : ""} ${className}`}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? errorId : hint ? hintId : undefined}
        {...props}
      />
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

Textarea.displayName = "Textarea";
