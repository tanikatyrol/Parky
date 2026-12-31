import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { AvatarUploader } from "@/components/profile/AvatarUploader";
import { NotificationToggle } from "@/components/profile/NotificationToggle";
import { ClearHistoryButton } from "@/components/settings/ClearHistoryButton";
import {
  DefaultCarPicker,
  type CarOption,
} from "@/components/settings/DefaultCarPicker";
import { EmailForm, PasswordForm } from "@/components/settings/SecurityForms";
import { ProfileDetailsForm } from "@/components/settings/ProfileDetailsForm";
import { SettingsSection } from "@/components/settings/ui";
import { signOutAction } from "@/lib/actions/auth";

export type AccountSettingsProps = {
  fullName: string;
  email: string;
  avatarUrl: string | null;
  phone: string;
  homeCity: string;
  memberSince: string | null;
  provider: string;
  lastSignIn: string | null;
  cars: CarOption[];
  defaultCarId: string | null;
  sessions: number;
  notificationsEnabled: boolean;
};

const dateFmt = new Intl.DateTimeFormat("en-MY", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kuala_Lumpur",
});

const stampFmt = new Intl.DateTimeFormat("en-MY", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Kuala_Lumpur",
});

function when(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFmt.format(date);
}

function stamp(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : `${stampFmt.format(date)} MYT`;
}

function providerLabel(provider: string) {
  if (provider === "email") return "Email & password";
  if (provider === "google") return "Google";
  if (provider === "apple") return "Apple";
  if (provider === "github") return "GitHub";
  return provider.charAt(0).toUpperCase() + provider.slice(1);
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-gutter-sm border-b border-line py-2 last:border-b-0 last:pb-0">
      <dt className="font-sans text-label-sm text-ink-secondary">{label}</dt>
      <dd className="min-w-0 truncate text-right font-sans text-label-lg text-ink">
        {value}
      </dd>
    </div>
  );
}

export function AccountSettingsView({
  fullName,
  email,
  avatarUrl,
  phone,
  homeCity,
  memberSince,
  provider,
  lastSignIn,
  cars,
  defaultCarId,
  sessions,
  notificationsEnabled,
}: AccountSettingsProps) {
  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex items-start gap-gutter-sm">
        <Link
          href="/account"
          aria-label="Back to profile"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink shadow-card transition-colors duration-[120ms] hover:bg-pale lg:hidden"
        >
          <Icon name="arrow-left" className="h-5 w-5" />
        </Link>
        <div className="min-w-0">
          <h1 className="font-display text-headline-lg-mobile text-ink lg:text-headline-lg">
            Account Settings
          </h1>
          <p className="font-sans text-body-md text-ink-variant lg:text-body-lg">
            Your details, sign-in and parking preferences in one place.
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-gutter-lg lg:grid lg:grid-cols-12 lg:items-start">
        {/* ---------------------------------- Identity --------------------------------- */}
        <div className="flex flex-col gap-gutter-md lg:col-span-4 lg:sticky lg:top-8">
          <article
            aria-label="Account summary"
            className="flex flex-col items-center gap-gutter-md rounded-xl bg-surface p-gutter-lg text-center shadow-ambient"
          >
            <AvatarUploader
              src={avatarUrl}
              name={fullName}
              email={email}
              idPrefix="settings-avatar"
            />
            <div className="min-w-0">
              <h2 className="truncate font-display text-headline-md text-ink">
                {fullName}
              </h2>
              <p className="truncate font-sans text-body-md text-ink-variant">
                {email}
              </p>
            </div>

            <dl className="w-full text-left">
              <MetaRow label="Member since" value={when(memberSince)} />
              <MetaRow label="Sign-in" value={providerLabel(provider)} />
              <MetaRow label="Last sign-in" value={stamp(lastSignIn)} />
              <MetaRow
                label="Vehicles"
                value={`${cars.length} ${cars.length === 1 ? "car" : "cars"}`}
              />
              <MetaRow
                label="Saved spots"
                value={sessions.toLocaleString("en-MY")}
              />
            </dl>
          </article>

          <p className="hidden items-start gap-2 rounded-xl bg-pale p-gutter-md font-sans text-body-md text-ink-variant lg:flex">
            <Icon
              name="shield"
              className="mt-0.5 h-4 w-4 shrink-0 text-berry"
              strokeWidth={2}
            />
            Changes here reach every device you sign in on.
          </p>
        </div>

        {/* ---------------------------------- Sections -------------------------------- */}
        <div className="flex flex-col gap-gutter-lg lg:col-span-8">
          <SettingsSection
            icon="person"
            title="Profile details"
            description="How PARKY addresses you around the app."
          >
            <ProfileDetailsForm
              fullName={fullName}
              phone={phone}
              homeCity={homeCity}
            />
          </SettingsSection>

          <SettingsSection
            icon="globe"
            title="Email address"
            description="Where PARKY sends confirmations and reminders."
          >
            <EmailForm email={email} />
          </SettingsSection>

          <SettingsSection
            icon="shield"
            title="Password"
            description="Confirm your current password before setting a new one."
          >
            {provider === "email" ? (
              <PasswordForm />
            ) : (
              <p className="rounded-md bg-canvas px-gutter-md py-3 font-sans text-body-md text-ink-variant">
                This account signs in with {providerLabel(provider)}, so there
                is no PARKY password to change.
              </p>
            )}
          </SettingsSection>

          <SettingsSection
            icon="globe"
            title="Language"
            description="PARKY speaks English, Bahasa Malaysia and 中文."
          >
            <LanguageSwitcher />
          </SettingsSection>

          <SettingsSection
            icon="bell"
            title="Preferences"
            description="What PARKY should do without being asked."
          >
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="flex min-w-0 flex-col">
                  <span className="font-sans text-title-md text-ink">
                    Parking notifications
                  </span>
                  <span className="font-sans text-body-md text-ink-variant">
                    Reminders about an active spot, and tips while you&rsquo;re
                    parked.
                  </span>
                </span>
                <NotificationToggle initial={notificationsEnabled} />
              </div>

              <div className="border-t border-line pt-gutter-md">
                <DefaultCarPicker cars={cars} initialId={defaultCarId} />
              </div>
            </div>
          </SettingsSection>

          <SettingsSection
            icon="trash"
            title="Your data"
            description="Parking history belongs to you, and only you can delete it."
            tone="danger"
          >
            <ClearHistoryButton sessions={sessions} />
          </SettingsSection>

          <form
            action={signOutAction}
            className="flex flex-wrap items-center justify-between gap-gutter-sm rounded-xl bg-surface p-gutter-md shadow-card lg:p-gutter-lg"
          >
            <span className="flex items-center gap-gutter-sm">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-error/10 text-error">
                <Icon name="logout" className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-sans text-title-md text-ink">
                  Sign out
                </span>
                <span className="block font-sans text-body-md text-ink-variant">
                  You&rsquo;ll need your password to come back.
                </span>
              </span>
            </span>
            <button type="submit" className="btn-outline min-h-11 px-gutter-lg">
              Sign out
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
