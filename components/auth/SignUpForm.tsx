"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signUpAction, type AuthState } from "@/lib/actions/auth";
import { FormNotice, SubmitButton } from "@/components/auth/AuthShell";
import { PasswordField } from "@/components/auth/PasswordField";

export function SignUpForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(signUpAction, null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {state?.error ? <FormNotice tone="error">{state.error}</FormNotice> : null}
      {state?.message ? <FormNotice tone="success">{state.message}</FormNotice> : null}

      <div>
        <label htmlFor="full_name" className="field-label">
          Full name
        </label>
        <input
          id="full_name"
          name="full_name"
          type="text"
          autoComplete="name"
          required
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          placeholder="Alex Tan"
          className="field"
        />
      </div>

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
        autoComplete="new-password"
        value={password}
        onChange={setPassword}
        hint="8 characters minimum."
      />

      <SubmitButton pending={pending}>Create account</SubmitButton>

      <p className="text-center font-sans text-body-md text-ink-variant">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-semibold text-berry hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
