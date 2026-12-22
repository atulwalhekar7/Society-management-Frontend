import type { InputHTMLAttributes } from "react";
import { useState } from "react";
import { Icon } from "./icons";

const field =
  "w-full rounded-sm bg-surface border border-border py-2.5 pl-10 pr-12 text-sm text-body placeholder:text-muted transition-colors duration-150 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-50 disabled:cursor-not-allowed";

interface SearchInputProps extends InputHTMLAttributes<HTMLInputElement> {
  placeholder?: string;
  onSearch?: (value: string) => void;
  debounceMs?: number;
  className?: string;
}

export const SearchInput = ({
  placeholder = "Search...",
  onSearch,
  debounceMs = 300,
  className = "",
  value: controlledValue,
  onChange,
  ...props
}: SearchInputProps) => {
  const [internalValue, setInternalValue] = useState("");

  const value = controlledValue ?? internalValue;
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (controlledValue === undefined) setInternalValue(newValue);
    onChange?.(e);
  };

  const handleClear = () => {
    if (controlledValue === undefined) setInternalValue("");
    onChange?.({ target: { value: "" } } as any);
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Icon name="search" size={18} className="absolute inset-y-0 left-0 pl-3 flex items-center text-muted pointer-events-none" />
        <input
          type="search"
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          className={field}
          {...props}
        />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted hover:text-heading transition-colors"
            aria-label="Clear search"
          >
            <Icon name="x" size={18} />
          </button>
        )}
      </div>
    </div>
  );
};

SearchInput.displayName = "SearchInput";
