"use client";

import { useActionState, useState } from "react";
import { updatePasswordAction, type AuthState } from "@/lib/actions/auth";
import { FormNotice, SubmitButton } from "@/components/auth/AuthShell";
import { PasswordField } from "@/components/auth/PasswordField";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    updatePasswordAction,
    null,
  );
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {state?.error ? (
        <FormNotice tone="error">{state.error}</FormNotice>
      ) : null}

      <PasswordField
        id="password"
        name="password"
        label="New password"
        autoComplete="new-password"
        value={password}
        onChange={setPassword}
        hint="8 characters minimum."
      />

      <PasswordField
        id="confirm_password"
        name="confirm_password"
        label="Confirm new password"
        autoComplete="new-password"
        value={confirm}
        onChange={setConfirm}
        placeholder="Repeat your password"
      />

      <SubmitButton pending={pending}>Save new password</SubmitButton>
    </form>
  );
}
