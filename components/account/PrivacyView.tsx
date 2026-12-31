import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { ClearHistoryButton } from "@/components/settings/ClearHistoryButton";
import { SettingsSection } from "@/components/settings/ui";

export type PrivacyProps = {
  email: string;
  lastSignIn: string | null;
  counts: {
    vehicles: number;
    sessions: number;
    savedPlaces: number;
    favourites: number;
  };
  hasPhoto: boolean;
};

const stampFmt = new Intl.DateTimeFormat("en-MY", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Kuala_Lumpur",
});

function Row({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: Parameters<typeof Icon>[0]["name"];
}) {
  return (
    <div className="flex items-center justify-between gap-gutter-sm border-b border-line py-2.5 last:border-b-0 last:pb-0">
      <span className="flex min-w-0 items-center gap-2">
        <Icon
          name={icon}
          className="h-4 w-4 shrink-0 text-berry"
          strokeWidth={2}
        />
        <span className="truncate font-sans text-body-md text-ink">
          {label}
        </span>
      </span>
      <span className="shrink-0 font-sans text-label-lg tabular-nums text-ink">
        {value}
      </span>
    </div>
  );
}

export function PrivacyView({
  email,
  lastSignIn,
  counts,
  hasPhoto,
}: PrivacyProps) {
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
            Privacy &amp; Security
          </h1>
          <p className="font-sans text-body-md text-ink-variant lg:text-body-lg">
            What PARKY keeps, who can read it, and how to take it with you.
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-gutter-lg lg:grid lg:grid-cols-2 lg:items-start">
        <SettingsSection
          icon="shield"
          title="What's stored"
          description="Everything below is tied to this account only."
        >
          <div className="flex flex-col">
            <Row label="Vehicles" value={String(counts.vehicles)} icon="car" />
            <Row
              label="Parking sessions"
              value={String(counts.sessions)}
              icon="history"
            />
            <Row
              label="Saved locations"
              value={String(counts.savedPlaces)}
              icon="bookmark"
            />
            <Row
              label="Favourites"
              value={String(counts.favourites)}
              icon="heart"
            />
            <Row
              label="Profile photo"
              value={hasPhoto ? "Uploaded" : "None"}
              icon="camera"
            />
          </div>
          <p className="rounded-md bg-canvas px-gutter-md py-3 font-sans text-body-md text-ink-variant">
            Row-level security is on for every table: your session cookie signs
            each request, and Postgres refuses rows that aren&rsquo;t yours —
            even if a query asked for them.
          </p>
        </SettingsSection>

        <div className="flex flex-col gap-gutter-lg">
          <SettingsSection
            icon="person"
            title="This session"
            description="The account currently signed in on this device."
          >
            <div className="flex flex-col">
              <div className="flex items-center justify-between gap-gutter-sm border-b border-line py-2.5">
                <span className="font-sans text-body-md text-ink">Email</span>
                <span className="min-w-0 truncate text-right font-sans text-label-lg text-ink">
                  {email}
                </span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm pt-2.5">
                <span className="font-sans text-body-md text-ink">
                  Last sign-in
                </span>
                <span className="shrink-0 font-sans text-label-lg text-ink">
                  {lastSignIn
                    ? `${stampFmt.format(new Date(lastSignIn))} MYT`
                    : "—"}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-gutter-sm">
              <Link
                href="/account/settings"
                className="btn-outline min-h-10 px-gutter-md text-label-sm"
              >
                Change password
              </Link>
              <Link
                href="/account/settings"
                className="btn-secondary min-h-10 px-gutter-md text-label-sm"
              >
                Change email
              </Link>
            </div>
          </SettingsSection>

          <SettingsSection
            icon="upload"
            title="Take your data with you"
            description="One JSON file: profile, cars, sessions, saved places, favourites."
          >
            <a
              href="/api/account/export"
              download
              className="btn-primary min-h-11 w-full px-gutter-lg"
            >
              <Icon name="upload" className="h-4 w-4" strokeWidth={2} />
              Download my data
            </a>
          </SettingsSection>

          <SettingsSection
            icon="trash"
            title="Delete parking history"
            description="Wipes saved sessions. Cars, places and favourites stay."
            tone="danger"
          >
            <ClearHistoryButton sessions={counts.sessions} />
            <p className="font-sans text-label-sm text-ink-secondary">
              To remove individual places, use{" "}
              <Link
                href="/account/saved"
                className="text-berry hover:underline"
              >
                Saved Locations
              </Link>{" "}
              or{" "}
              <Link
                href="/account/favourites"
                className="text-berry hover:underline"
              >
                Favourites
              </Link>
              .
            </p>
          </SettingsSection>
        </div>
      </div>
    </div>
  );
}
