"use client";

import { useActionState, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import {
  changeEmail,
  changePassword,
  type SettingsState,
} from "@/lib/actions/settings";
import { Field, Notice, fieldClass } from "@/components/settings/ui";

const initialState: SettingsState = {};

export function EmailForm({ email }: { email: string }) {
  const [state, formAction, pending] = useActionState(
    changeEmail,
    initialState,
  );
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm rounded-md bg-canvas px-gutter-md py-3">
        <span className="flex min-w-0 flex-col">
          <span className="font-sans text-label-sm text-ink-secondary">
            Current email
          </span>
          <span className="truncate font-sans text-body-md text-ink">
            {email}
          </span>
        </span>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="btn-ghost min-h-9 shrink-0 px-3 text-label-sm"
        >
          {open ? "Cancel" : "Change email"}
        </button>
      </div>

      {state.ok ? <Notice kind="ok">{state.message}</Notice> : null}

      {open ? (
        <form
          action={formAction}
          className="parky-swap flex flex-col gap-gutter-md"
        >
          {state.error ? <Notice kind="error">{state.error}</Notice> : null}

          <Field
            label="New email address"
            htmlFor="settings-email"
            error={state.fieldErrors?.email}
            hint="We'll send a confirmation link before anything changes."
          >
            <input
              id="settings-email"
              type="email"
              name="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
              className={fieldClass}
            />
          </Field>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={pending}
              className="btn-primary min-h-11 px-gutter-lg"
            >
              {pending ? "Sending…" : "Send confirmation link"}
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}

/** Password change: current password first, then the new one twice. */
export function PasswordForm() {
  const [state, formAction, pending] = useActionState(
    changePassword,
    initialState,
  );
  const [reveal, setReveal] = useState(false);

  const type = reveal ? "text" : "password";

  return (
    <form action={formAction} className="flex flex-col gap-gutter-md">
      {state.ok ? <Notice kind="ok">{state.message}</Notice> : null}
      {state.error ? <Notice kind="error">{state.error}</Notice> : null}

      <Field
        label="Current password"
        htmlFor="settings-current"
        error={state.fieldErrors?.current}
      >
        <input
          id="settings-current"
          type="password"
          name="current"
          autoComplete="current-password"
          required
          className={fieldClass}
        />
      </Field>

      <div className="grid gap-gutter-md lg:grid-cols-2">
        <Field
          label="New password"
          htmlFor="settings-password"
          error={state.fieldErrors?.password}
          hint="At least 8 characters."
        >
          <input
            id="settings-password"
            type={type}
            name="password"
            autoComplete="new-password"
            minLength={8}
            required
            className={fieldClass}
          />
        </Field>

        <Field
          label="Confirm new password"
          htmlFor="settings-confirm"
          error={state.fieldErrors?.confirm}
        >
          <input
            id="settings-confirm"
            type={type}
            name="confirm"
            autoComplete="new-password"
            minLength={8}
            required
            className={fieldClass}
          />
        </Field>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <button
          type="button"
          onClick={() => setReveal((value) => !value)}
          aria-pressed={reveal}
          className="btn-ghost min-h-9 px-3 text-label-sm"
        >
          <Icon
            name={reveal ? "eye-off" : "eye"}
            className="h-4 w-4"
            strokeWidth={2}
          />
          {reveal ? "Hide passwords" : "Show passwords"}
        </button>

        <button
          type="submit"
          disabled={pending}
          className="btn-primary min-h-11 px-gutter-lg"
        >
          {pending ? "Updating…" : "Update password"}
        </button>
      </div>
    </form>
  );
}
