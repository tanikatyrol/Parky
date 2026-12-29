"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { signInAction, signUpAction, type AuthState } from "@/lib/actions/auth";

const fieldClass =
  "w-full min-h-12 rounded-md border border-line bg-canvas px-4 font-sans text-body-md text-ink placeholder:text-ink-variant focus:border-berry focus:outline-none focus:ring-2 focus:ring-pink/25";
const labelClass = "font-sans text-label-lg text-ink";
const submitClass =
  "press inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-berry px-gutter-lg py-3 font-sans text-label-lg text-white shadow-card transition-[background-color,opacity] duration-[120ms] hover:bg-berry-600 disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-secondary";

function Notice({
  tone,
  children,
}: {
  tone: "error" | "success";
  children: React.ReactNode;
}) {
  const styles =
    tone === "error"
      ? "border-error/30 bg-canvas text-error"
      : "border-success/30 bg-canvas text-ink";
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-md border px-3.5 py-2.5 font-sans text-body-md ${styles}`}
    >
      {children}
    </p>
  );
}

function PasswordInput({
  id,
  name,
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoComplete: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        required
        minLength={8}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`${fieldClass} pr-12`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-ink-variant transition-colors hover:text-berry"
      >
        <Icon name={visible ? "eye-off" : "eye"} className="h-5 w-5" />
      </button>
    </div>
  );
}

export function AuthPanel({
  initialMode,
  next,
  notice,
  showBackLink = false,
}: {
  initialMode: "signin" | "signup";
  next?: string;
  notice?: React.ReactNode;
  showBackLink?: boolean;
}) {
  const [mode, setMode] = useState(initialMode);
  const [signInState, signIn, signInPending] = useActionState<
    AuthState,
    FormData
  >(signInAction, null);
  const [signUpState, signUp, signUpPending] = useActionState<
    AuthState,
    FormData
  >(signUpAction, null);

  const [signInEmail, setSignInEmail] = useState("");
  const [signInPassword, setSignInPassword] = useState("");
  const [signUpName, setSignUpName] = useState("");
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [socialNotice, setSocialNotice] = useState<string | null>(null);

  const tabClass = (active: boolean) =>
    `min-h-11 rounded-md font-sans text-label-lg transition-colors duration-[120ms] ${
      active
        ? "bg-surface text-berry shadow-card"
        : "text-ink-variant hover:text-ink"
    }`;

  return (
    <div className="flex flex-col gap-gutter-md">
      {notice}

      <div
        role="tablist"
        aria-label="Authentication mode"
        className="grid grid-cols-2 gap-1 rounded-lg bg-canvas p-1"
      >
        <button
          type="button"
          role="tab"
          id="tab-signin"
          aria-selected={mode === "signin"}
          aria-controls="panel-signin"
          onClick={() => setMode("signin")}
          className={tabClass(mode === "signin")}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          id="tab-signup"
          aria-selected={mode === "signup"}
          aria-controls="panel-signup"
          onClick={() => setMode("signup")}
          className={tabClass(mode === "signup")}
        >
          Create Account
        </button>
      </div>

      {mode === "signin" ? (
        <form
          id="panel-signin"
          role="tabpanel"
          aria-labelledby="tab-signin"
          action={signIn}
          noValidate
          className="flex flex-col gap-gutter-md"
        >
          {next ? <input type="hidden" name="next" value={next} /> : null}
          {signInState?.error ? (
            <Notice tone="error">{signInState.error}</Notice>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="signin-email" className={labelClass}>
              Email
            </label>
            <input
              id="signin-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              required
              value={signInEmail}
              onChange={(event) => setSignInEmail(event.target.value)}
              placeholder="you@example.com"
              className={fieldClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-gutter-sm">
              <label htmlFor="signin-password" className={labelClass}>
                Password
              </label>
              <Link
                href="/forgot-password"
                className="font-sans text-label-sm text-berry hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              id="signin-password"
              name="password"
              value={signInPassword}
              onChange={setSignInPassword}
              placeholder="Enter password"
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={signInPending}
            className={submitClass}
          >
            {signInPending ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
                Signing in…
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>
      ) : (
        <form
          id="panel-signup"
          role="tabpanel"
          aria-labelledby="tab-signup"
          action={signUp}
          noValidate
          className="flex flex-col gap-gutter-md"
        >
          {signUpState?.error ? (
            <Notice tone="error">{signUpState.error}</Notice>
          ) : null}
          {signUpState?.message ? (
            <Notice tone="success">{signUpState.message}</Notice>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="signup-name" className={labelClass}>
              Full Name
            </label>
            <input
              id="signup-name"
              name="full_name"
              type="text"
              autoComplete="name"
              required
              value={signUpName}
              onChange={(event) => setSignUpName(event.target.value)}
              placeholder="Alex Tan"
              className={fieldClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="signup-email" className={labelClass}>
              Email
            </label>
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              required
              value={signUpEmail}
              onChange={(event) => setSignUpEmail(event.target.value)}
              placeholder="you@example.com"
              className={fieldClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="signup-password" className={labelClass}>
              Password
            </label>
            <PasswordInput
              id="signup-password"
              name="password"
              value={signUpPassword}
              onChange={setSignUpPassword}
              placeholder="Create a password"
              autoComplete="new-password"
            />
          </div>

          <button
            type="submit"
            disabled={signUpPending}
            className={submitClass}
          >
            {signUpPending ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
                Creating account…
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>
      )}

      <div className="flex items-center gap-gutter-sm">
        <span className="h-px flex-1 bg-line" />
        <span className="font-sans text-label-sm text-ink-variant">
          or continue with
        </span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="grid grid-cols-2 gap-gutter-sm">
        {[
          { label: "Google", icon: "globe" as const },
          { label: "Apple", icon: "smartphone" as const },
        ].map((provider) => (
          <button
            key={provider.label}
            type="button"
            onClick={() =>
              setSocialNotice(
                `${provider.label} sign-in isn't connected yet — use your email and password for now.`,
              )
            }
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-canvas px-4 font-sans text-label-lg text-ink transition-colors duration-[120ms] hover:bg-pale"
          >
            <Icon name={provider.icon} className="h-[18px] w-[18px]" />
            {provider.label}
          </button>
        ))}
      </div>

      {socialNotice ? (
        <p
          role="status"
          className="text-center font-sans text-label-sm text-ink-variant"
        >
          {socialNotice}
        </p>
      ) : null}

      {showBackLink ? (
        <div className="hidden pt-1 text-center lg:block">
          <Link
            href="/"
            className="font-sans text-label-sm text-berry hover:underline"
          >
            Back to Onboarding
          </Link>
        </div>
      ) : null}
    </div>
  );
}
