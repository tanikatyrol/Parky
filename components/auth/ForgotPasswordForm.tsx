"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { requestPasswordResetAction, type AuthState } from "@/lib/actions/auth";
import { FormNotice, SubmitButton } from "@/components/auth/AuthShell";

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    requestPasswordResetAction,
    null,
  );
  const [email, setEmail] = useState("");

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {state?.error ? (
        <FormNotice tone="error">{state.error}</FormNotice>
      ) : null}
      {state?.message ? (
        <FormNotice tone="success">{state.message}</FormNotice>
      ) : null}

      <div>
        <label htmlFor="email" className="field-label">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="field"
        />
      </div>

      <SubmitButton pending={pending}>Send reset link</SubmitButton>

      <p className="text-center font-sans text-body-md text-ink-variant">
        <Link
          href="/sign-in"
          className="font-semibold text-berry hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
