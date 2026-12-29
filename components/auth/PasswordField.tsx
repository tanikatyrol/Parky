"use client";

import { useId, useState } from "react";

export function PasswordField({
  id,
  name,
  label,
  autoComplete,
  value,
  onChange,
  placeholder = "At least 8 characters",
  hint,
}: {
  id?: string;
  name: string;
  label: string;
  autoComplete?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
}) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={fieldId} className="field-label">
        {label}
      </label>
      <div className="relative">
        <input
          id={fieldId}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          required
          minLength={8}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="field pr-12"
          aria-describedby={hint ? `${fieldId}-hint` : undefined}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-canvas hover:text-ink"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="h-5 w-5"
          >
            {visible ? (
              <>
                <path
                  d="M4 4l16 16M10.6 10.7a2 2 0 0 0 2.8 2.8"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
                <path
                  d="M6.5 7.3C4.9 8.5 3.6 10.1 3 12c1.4 3.4 4.9 5.8 9 5.8 1.6 0 3.1-.4 4.4-1.1M17.9 15.2c1.3-1 2.3-2.1 2.8-3.2-1.4-3.4-4.9-5.8-9-5.8-.7 0-1.4.1-2 .2"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <>
                <path
                  d="M3 12c1.4-3.4 4.9-5.8 9-5.8s7.6 2.4 9 5.8c-1.4 3.4-4.9 5.8-9 5.8S4.4 15.4 3 12Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="2.6"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
              </>
            )}
          </svg>
        </button>
      </div>
      {hint ? (
        <p
          id={`${fieldId}-hint`}
          className="mt-1.5 font-sans text-label-sm font-medium text-ink-variant"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}
