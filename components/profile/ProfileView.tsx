import Link from "next/link";
import { AvatarUploader } from "@/components/profile/AvatarUploader";
import { EditProfileDialog } from "@/components/profile/EditProfileDialog";
import { NotificationToggle } from "@/components/profile/NotificationToggle";
import { Icon, type IconName } from "@/components/icons/Icon";
import { signOutAction } from "@/lib/actions/auth";

export type ProfileViewProps = {
  fullName: string;
  email: string;
  avatarUrl: string | null;
  phone: string;
  homeCity: string;
  vehicles: number;
  sessions: number;
  notificationsEnabled: boolean;
};

function MenuRow({
  icon,
  label,
  href,
  badge,
  soon,
  highlight,
  danger,
}: {
  icon: IconName;
  label: string;
  href?: string;
  badge?: string;
  soon?: boolean;
  highlight?: boolean;
  danger?: boolean;
}) {
  const body = (
    <>
      <span className="flex min-w-0 items-center gap-gutter-sm">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${
            highlight
              ? "bg-berry text-white"
              : danger
                ? "bg-error/10 text-error"
                : "bg-pale text-berry"
          }`}
        >
          <Icon name={icon} className="h-5 w-5" />
        </span>
        <span
          className={`truncate font-sans text-title-md ${
            highlight ? "text-berry" : danger ? "text-error" : "text-ink"
          }`}
        >
          {label}
        </span>
      </span>

      <span className="flex shrink-0 items-center gap-1">
        {badge ? (
          <span
            className={`rounded-full px-2 py-0.5 font-sans text-label-sm tabular-nums ${
              highlight ? "bg-surface text-berry" : "bg-canvas text-ink-variant"
            }`}
          >
            {badge}
          </span>
        ) : null}
        {soon ? (
          <span className="rounded-full bg-canvas px-2 py-0.5 font-sans text-label-sm text-ink-variant">
            Soon
          </span>
        ) : null}
        <Icon
          name="chevron-right"
          className={`h-5 w-5 ${highlight ? "text-berry" : "text-ink-secondary"}`}
        />
      </span>
    </>
  );

  const classes = `flex min-h-12 items-center justify-between gap-gutter-sm rounded-lg px-3 py-2.5 transition-colors duration-[120ms] ${
    highlight
      ? "bg-pale text-berry hover:bg-pale-high"
      : danger
        ? "hover:bg-error/10"
        : "hover:bg-canvas"
  }`;

  if (href) {
    return (
      <Link href={href} className={classes}>
        {body}
      </Link>
    );
  }

  return (
    <div
      className={`${classes} cursor-default`}
      aria-disabled={soon ? "true" : undefined}
    >
      {body}
    </div>
  );
}

export function ProfileView({
  fullName,
  email,
  avatarUrl,
  phone,
  homeCity,
  vehicles,
  sessions,
  notificationsEnabled,
}: ProfileViewProps) {
  const carLabel = `${vehicles} ${vehicles === 1 ? "car" : "cars"}`;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-sm lg:gap-gutter-md">
        <div>
          <h1 className="font-display text-headline-lg-mobile text-ink lg:text-headline-lg">
            <span className="lg:hidden">Profile</span>
            <span className="hidden lg:inline">User Profile</span>
          </h1>
          <p className="hidden font-sans text-body-md text-ink-variant lg:block lg:text-body-lg">
            Manage your account, vehicles, and parking preferences.
          </p>
        </div>

        <EditProfileDialog
          fullName={fullName}
          phone={phone}
          homeCity={homeCity}
          email={email}
        />
      </header>

      <div className="flex flex-col gap-gutter-lg lg:grid lg:grid-cols-12 lg:items-start">
        <div className="flex flex-col gap-gutter-lg lg:col-span-5">
          {/* Mobile summary */}
          <section aria-label="User summary" className="lg:hidden">
            <article className="flex items-center gap-gutter-md rounded-xl bg-surface p-gutter-md shadow-ambient">
              <AvatarUploader
                src={avatarUrl}
                name={fullName}
                email={email}
                className="h-16 w-16"
                textClassName="text-lg"
                idPrefix="profile-avatar-mobile"
                compact
              />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <h2 className="truncate font-display text-headline-md text-ink">
                  {fullName}
                </h2>
                <p className="truncate font-sans text-body-md text-ink-variant">
                  {email}
                </p>
                <div className="mt-1 flex items-center gap-gutter-sm">
                  <span className="rounded-full bg-pale px-2.5 py-0.5 font-sans text-label-sm tabular-nums text-berry">
                    {vehicles} {vehicles === 1 ? "Vehicle" : "Vehicles"}
                  </span>
                  <span className="rounded-full bg-canvas px-2.5 py-0.5 font-sans text-label-sm tabular-nums text-ink-variant">
                    {sessions} {sessions === 1 ? "Session" : "Sessions"}
                  </span>
                </div>
              </div>
            </article>
          </section>

          {/* Desktop summary */}
          <article className="hidden flex-col items-center gap-gutter-md rounded-xl bg-surface p-gutter-lg text-center shadow-ambient lg:flex">
            <AvatarUploader
              src={avatarUrl}
              name={fullName}
              email={email}
              className="h-24 w-24"
              textClassName="text-2xl"
              idPrefix="profile-avatar-desktop"
            />
            <div>
              <h2 className="font-display text-headline-md text-ink">
                {fullName}
              </h2>
              <p className="font-sans text-body-md text-ink-variant">{email}</p>
            </div>
            <div className="grid w-full grid-cols-2 gap-gutter-sm border-t border-line pt-gutter-sm">
              <div className="rounded-lg bg-canvas p-3 text-left">
                <span className="font-sans text-label-sm text-ink-variant">
                  Vehicles
                </span>
                <p className="font-display text-headline-md tabular-nums text-berry">
                  {vehicles}
                </p>
              </div>
              <div className="rounded-lg bg-canvas p-3 text-left">
                <span className="font-sans text-label-sm text-ink-variant">
                  Saved Spots
                </span>
                <p className="font-display text-headline-md tabular-nums text-berry">
                  {sessions}
                </p>
              </div>
            </div>
          </article>

          <article className="hidden items-center gap-gutter-md rounded-xl bg-pale p-gutter-lg lg:flex">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascot-wave.png"
              alt=""
              width={1024}
              height={1024}
              className="h-16 w-16 shrink-0 rounded-lg bg-surface object-cover"
            />
            <div className="min-w-0">
              <h2 className="font-sans text-title-md text-ink">
                PARKY&rsquo;s got your back!
              </h2>
              <p className="font-sans text-body-md text-ink-variant">
                All your vehicles and parking spots are safely synced.
              </p>
            </div>
          </article>
        </div>

        <div className="flex flex-col gap-gutter-lg lg:col-span-7">
          <section
            aria-label="Garage and parking shortcuts"
            className="flex flex-col gap-gutter-sm lg:gap-1 lg:rounded-xl lg:bg-surface lg:p-gutter-md lg:shadow-card"
          >
            <h2 className="font-sans text-label-lg text-ink-variant lg:px-3 lg:py-2">
              Parking &amp; Vehicles
            </h2>
            <div className="flex flex-col gap-1 rounded-xl bg-surface p-2 shadow-card lg:bg-transparent lg:p-0 lg:shadow-none">
              <MenuRow
                icon="car"
                label="My Garage"
                href="/garage"
                badge={carLabel}
                highlight
              />
              <MenuRow
                icon="history"
                label="My Parking History"
                href="/history"
              />
              <MenuRow
                icon="bookmark"
                label="Saved Locations"
                href="/account/saved"
              />
              <MenuRow
                icon="heart"
                label="Favourites"
                href="/account/favourites"
              />
            </div>
          </section>

          <section
            aria-label="Preferences and support"
            className="flex flex-col gap-gutter-sm lg:gap-1 lg:rounded-xl lg:bg-surface lg:p-gutter-md lg:shadow-card"
          >
            <h2 className="font-sans text-label-lg text-ink-variant lg:px-3 lg:py-2">
              Preferences &amp; Support
            </h2>
            <div className="flex flex-col gap-1 rounded-xl bg-surface p-2 shadow-card lg:bg-transparent lg:p-0 lg:shadow-none">
              <div className="flex min-h-12 items-center justify-between gap-gutter-sm rounded-lg px-3 py-2.5">
                <span className="flex min-w-0 items-center gap-gutter-sm">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-pale text-berry">
                    <Icon name="bell" className="h-5 w-5" />
                  </span>
                  <span className="truncate font-sans text-title-md text-ink">
                    Notifications
                  </span>
                </span>
                <NotificationToggle initial={notificationsEnabled} />
              </div>

              <MenuRow
                icon="settings"
                label="Account Settings"
                href="/account/settings"
              />
              <MenuRow
                icon="shield"
                label="Privacy & Security"
                href="/account/privacy"
              />
              <MenuRow
                icon="help"
                label="Help & Support"
                href="/account/help"
              />

              <form action={signOutAction}>
                <button
                  type="submit"
                  className="flex min-h-12 w-full items-center justify-between gap-gutter-sm rounded-lg px-3 py-2.5 transition-colors duration-[120ms] hover:bg-error/10"
                >
                  <span className="flex min-w-0 items-center gap-gutter-sm">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-error/10 text-error">
                      <Icon name="logout" className="h-5 w-5" />
                    </span>
                    <span className="truncate font-sans text-title-md text-error">
                      Logout
                    </span>
                  </span>
                </button>
              </form>
            </div>
          </section>

          {/* Mobile buddy note */}
          <article className="flex items-center gap-gutter-md rounded-xl bg-pale p-gutter-md lg:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascot-wave.png"
              alt=""
              width={1024}
              height={1024}
              className="h-14 w-14 shrink-0 rounded-lg bg-surface object-cover"
            />
            <div className="min-w-0 flex-1">
              <h2 className="font-sans text-title-md text-ink">
                PARKY&rsquo;s got your back!
              </h2>
              <p className="font-sans text-body-md text-ink-variant">
                All your vehicles and parking spots are safely synced.
              </p>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
