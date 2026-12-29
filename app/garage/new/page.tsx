import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { AddVehicleForm } from "@/components/garage/AddVehicleForm";
import { Icon } from "@/components/icons/Icon";
import { requireShellUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Add Vehicle",
  description: "Tell PARKY a little about your ride.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AddVehiclePage() {
  const shellUser = await requireShellUser("/garage/new");

  return (
    <AppShell user={shellUser}>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-gutter-lg">
        <header className="flex items-center gap-gutter-sm lg:gap-gutter-md">
          <Link
            href="/garage"
            aria-label="Back to My Garage"
            className="press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink shadow-card transition-colors duration-[120ms] hover:bg-pale"
          >
            <Icon name="arrow-left" className="h-[22px] w-[22px]" />
          </Link>

          <div className="flex flex-col">
            <h1 className="font-display text-headline-lg-mobile text-ink lg:text-headline-lg">
              Add your vehicle
            </h1>
            <p className="font-sans text-body-md text-ink-variant lg:text-body-lg">
              Tell PARKY a little about your ride.
            </p>
          </div>
        </header>

        <AddVehicleForm />
      </div>
    </AppShell>
  );
}
