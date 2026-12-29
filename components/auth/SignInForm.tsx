"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signInAction, type AuthState } from "@/lib/actions/auth";
import { FormNotice, SubmitButton } from "@/components/auth/AuthShell";
import { PasswordField } from "@/components/auth/PasswordField";

export function SignInForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(signInAction, null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {next ? <input type="hidden" name="next" value={next} /> : null}

      {state?.error ? <FormNotice tone="error">{state.error}</FormNotice> : null}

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

      <PasswordField
        id="password"
        name="password"
        label="Password"
        autoComplete="current-password"
        value={password}
        onChange={setPassword}
      />

      <div className="flex justify-end">
        <Link
          href="/forgot-password"
          className="font-sans text-label-lg text-berry transition-opacity hover:opacity-80"
        >
          Forgot password?
        </Link>
      </div>

      <SubmitButton pending={pending}>Sign in</SubmitButton>

      <p className="text-center font-sans text-body-md text-ink-variant">
        New to PARKY?{" "}
        <Link href="/sign-up" className="font-semibold text-berry hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
