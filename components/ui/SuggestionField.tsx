"use client";

import { useId, useMemo, useRef, useState } from "react";

/**
 * Text input with a filtered suggestion list. Free text is always allowed —
 * the list is a shortcut, never a constraint — so grey imports and models that
 * aren't in the catalogue still save normally.
 */
export function SuggestionField({
  name,
  label,
  value,
  onChange,
  options,
  placeholder,
  required,
  error,
  inputClassName,
  labelClassName,
  emptyHint,
  maxSuggestions = 8,
}: {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  required?: boolean;
  error?: string;
  inputClassName: string;
  labelClassName: string;
  /** Shown under the field when there is nothing to suggest. */
  emptyHint?: string;
  maxSuggestions?: number;
}) {
  const baseId = useId();
  const listId = `${baseId}-list`;
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = useMemo(() => {
    const needle = value.trim().toLowerCase();
    const pool = needle
      ? options.filter((option) => option.toLowerCase().includes(needle))
      : options;
    // Never suggest exactly what's already typed.
    const filtered = pool.filter((option) => option.toLowerCase() !== needle);
    return filtered.slice(0, maxSuggestions);
  }, [value, options, maxSuggestions]);

  const showList = open && suggestions.length > 0;

  const choose = (option: string) => {
    onChange(option);
    setActiveIndex(-1);
    setOpen(false);
    inputRef.current?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (index + 1) % Math.max(suggestions.length, 1));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) =>
        index <= 0 ? Math.max(suggestions.length - 1, 0) : index - 1,
      );
      return;
    }
    if (event.key === "Enter" && showList && activeIndex >= 0) {
      event.preventDefault();
      choose(suggestions[activeIndex]);
      return;
    }
    if (event.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div className="relative flex flex-col gap-gutter-xs">
      <label htmlFor={baseId} className={labelClassName}>
        {label}
      </label>

      <input
        ref={inputRef}
        id={baseId}
        name={name}
        type="text"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          showList && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
        }
        aria-invalid={error ? true : undefined}
        autoComplete="off"
        required={required}
        value={value}
        placeholder={placeholder}
        onChange={(event) => {
          onChange(event.target.value);
          setActiveIndex(-1);
          setOpen(true);
        }}
        onClick={() => setOpen(true)}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          // Let a click on a suggestion land before the list unmounts.
          window.setTimeout(() => setOpen(false), 120);
        }}
        onKeyDown={onKeyDown}
        className={inputClassName}
      />

      {showList ? (
        <ul
          id={listId}
          role="listbox"
          aria-label={`${label} suggestions`}
          className="absolute inset-x-0 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-lg border border-line bg-surface p-1 shadow-ambient"
        >
          {suggestions.map((option, index) => (
            // Options stay unfocusable on purpose: the combobox pattern keeps
            // focus on the input and moves the active option with the arrow keys.
            <li
              key={option}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(option)}
              className={`cursor-pointer rounded-md px-3 py-2 font-sans text-body-md transition-colors duration-[120ms] ${
                index === activeIndex
                  ? "bg-pale text-berry"
                  : "text-ink hover:bg-canvas"
              }`}
            >
              {option}
            </li>
          ))}
        </ul>
      ) : null}

      {error ? (
        <span className="font-sans text-label-sm text-error">{error}</span>
      ) : emptyHint && !value.trim() && open ? (
        <span className="font-sans text-label-sm text-ink-variant">
          {emptyHint}
        </span>
      ) : null}
    </div>
  );
}
