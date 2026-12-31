"use client";

import { useActionState } from "react";
import { Icon } from "@/components/icons/Icon";
import { updateProfile, type ProfileFormState } from "@/lib/actions/profile";
import { Field, Notice, fieldClass } from "@/components/settings/ui";

const initialState: ProfileFormState = {};

export function ProfileDetailsForm({
  fullName,
  phone,
  homeCity,
}: {
  fullName: string;
  phone: string;
  homeCity: string;
}) {
  const [state, formAction, pending] = useActionState(
    updateProfile,
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-gutter-md">
      {state.error ? <Notice kind="error">{state.error}</Notice> : null}
      {state.ok ? <Notice kind="ok">Profile saved.</Notice> : null}

      <div className="grid gap-gutter-md lg:grid-cols-2">
        <div className="lg:col-span-2">
          <Field
            label="Full name"
            htmlFor="settings-name"
            error={state.fieldErrors?.full_name}
            hint="PARKY greets you with this on the home screen."
          >
            <input
              id="settings-name"
              type="text"
              name="full_name"
              defaultValue={fullName}
              autoComplete="name"
              required
              className={fieldClass}
            />
          </Field>
        </div>

        <Field
          label="Phone number"
          htmlFor="settings-phone"
          error={state.fieldErrors?.phone}
          hint="Optional. Only used for reminders you switch on."
        >
          <input
            id="settings-phone"
            type="tel"
            name="phone"
            defaultValue={phone}
            placeholder="+60 12 345 6789"
            autoComplete="tel"
            className={fieldClass}
          />
        </Field>

        <Field
          label="Home city"
          htmlFor="settings-city"
          error={state.fieldErrors?.home_city}
          hint="Helps PARKY suggest car parks near you."
        >
          <input
            id="settings-city"
            type="text"
            name="home_city"
            defaultValue={homeCity}
            placeholder="Petaling Jaya"
            autoComplete="address-level2"
            className={fieldClass}
          />
        </Field>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="btn-primary min-h-11 px-gutter-lg"
        >
          {pending ? (
            "Saving…"
          ) : (
            <>
              <Icon name="check" className="h-4 w-4" strokeWidth={2.5} />
              Save changes
            </>
          )}
        </button>
      </div>
    </form>
  );
}
