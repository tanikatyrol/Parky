import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { Icon, type IconName } from "@/components/icons/Icon";
import { requireShellUser } from "@/lib/session";

/**
 * Temporary screen shown for destinations that are designed but not built yet.
 * Each one is replaced by its real screen as it lands.
 */
export async function ComingSoon({
  title,
  copy,
  icon,
  nextPath,
}: {
  title: string;
  copy: string;
  icon: IconName;
  nextPath: string;
}) {
  const user = await requireShellUser(nextPath);

  return (
    <AppShell user={user}>
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-headline-lg-mobile text-ink lg:text-headline-lg">
            {title}
          </h1>
          <p className="font-sans text-body-md text-ink-variant lg:text-body-lg">
            {copy}
          </p>
        </div>

        <div className="flex flex-col items-center gap-gutter-md rounded-xl bg-surface p-gutter-lg text-center shadow-card">
          <span
            aria-hidden="true"
            className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-pale text-berry"
          >
            <Icon name={icon} className="h-7 w-7" />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-headline-md text-ink">
              Coming up next
            </h2>
            <p className="font-sans text-body-md text-ink-variant">
              This screen is on the PARKY build list — it will land in an
              upcoming update.
            </p>
          </div>
          <Link
            href="/home"
            className="press inline-flex min-h-12 w-full items-center justify-center gap-gutter-sm rounded-lg bg-berry px-gutter-lg py-3 font-sans text-label-lg text-white shadow-card hover:opacity-95 sm:w-auto"
          >
            <Icon name="home" className="h-5 w-5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
