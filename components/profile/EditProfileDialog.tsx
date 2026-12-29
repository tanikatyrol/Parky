"use client";

import { useActionState, useEffect, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { updateProfile, type ProfileFormState } from "@/lib/actions/profile";

const initialState: ProfileFormState = {};

const inputClass =
  "w-full min-h-12 rounded-md border border-line bg-surface px-gutter-md py-3 font-sans text-body-md text-ink placeholder:text-ink-variant focus:border-berry focus:outline-none";

export function EditProfileDialog({
  fullName,
  phone,
  homeCity,
  email,
}: {
  fullName: string;
  phone: string;
  homeCity: string;
  email: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    updateProfile,
    initialState,
  );

  useEffect(() => {
    if (!state.ok) return;
    const timer = setTimeout(() => setOpen(false), 600);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-surface px-4 font-sans text-label-lg text-berry shadow-card transition-colors duration-[120ms] hover:bg-pale lg:min-h-12 lg:gap-gutter-sm lg:rounded-lg lg:px-gutter-lg lg:py-3"
      >
        <Icon name="edit" className="h-[18px] w-[18px] lg:h-5 lg:w-5" />
        <span>Edit Profile</span>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-page-margin sm:items-center"
        >
          <form
            action={formAction}
            className="flex w-full max-w-md flex-col gap-gutter-md rounded-t-xl bg-surface p-gutter-lg shadow-ambient sm:rounded-xl"
          >
            <div className="flex items-start justify-between gap-gutter-sm">
              <div>
                <h2
                  id="edit-profile-title"
                  className="font-display text-headline-md text-ink"
                >
                  Edit profile
                </h2>
                <p className="font-sans text-body-md text-ink-variant">
                  {email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-canvas text-ink-variant hover:bg-pale"
              >
                <Icon name="close" className="h-[18px] w-[18px]" />
              </button>
            </div>

            {state.error ? (
              <p
                role="alert"
                className="rounded-lg border border-error/30 bg-canvas px-3 py-2 font-sans text-body-md text-error"
              >
                {state.error}
              </p>
            ) : null}

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-sans text-label-lg text-ink">
                Full name
              </span>
              <input
                type="text"
                name="full_name"
                defaultValue={fullName}
                required
                className={inputClass}
              />
              {state.fieldErrors?.full_name ? (
                <span className="font-sans text-label-sm text-error">
                  {state.fieldErrors.full_name}
                </span>
              ) : null}
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-sans text-label-lg text-ink">
                Phone number
              </span>
              <input
                type="tel"
                name="phone"
                defaultValue={phone}
                placeholder="+60 12 345 6789"
                className={inputClass}
              />
              {state.fieldErrors?.phone ? (
                <span className="font-sans text-label-sm text-error">
                  {state.fieldErrors.phone}
                </span>
              ) : null}
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-sans text-label-lg text-ink">
                Home city
              </span>
              <input
                type="text"
                name="home_city"
                defaultValue={homeCity}
                placeholder="Petaling Jaya"
                className={inputClass}
              />
            </label>

            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm">
              {state.ok ? (
                <span className="mr-auto inline-flex items-center gap-1 font-sans text-label-sm text-success-strong">
                  <Icon name="check-circle" className="h-4 w-4" />
                  Saved
                </span>
              ) : null}

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-12 items-center justify-center rounded-lg bg-pale px-gutter-lg font-sans text-label-lg text-berry transition-colors hover:bg-pale-high"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={pending}
                className="press inline-flex min-h-12 items-center justify-center rounded-lg bg-berry px-gutter-lg font-sans text-label-lg text-white shadow-card hover:opacity-95 disabled:opacity-60"
              >
                {pending ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}
