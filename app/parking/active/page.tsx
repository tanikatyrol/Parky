import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { Icon } from "@/components/icons/Icon";
import { createClient } from "@/lib/supabase/server";
import { requireSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Find My Car",
  description: "Jump straight to the parking session that is still running.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ActiveParkingPage() {
  const { user, shellUser } = await requireSession("/parking/active");

  const supabase = await createClient();
  const { data } = await supabase
    .from("parking_sessions")
    .select("id")
    .eq("user_id", user.id)
    .is("ended_at", null)
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const active = (data ?? null) as { id: string } | null;
  if (active) redirect(`/parking/${active.id}`);

  return (
    <AppShell user={shellUser}>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-gutter-lg">
        <header className="flex items-center gap-gutter-sm">
          <Link
            href="/home"
            aria-label="Back to Home"
            className="press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink shadow-card transition-colors hover:bg-pale"
          >
            <Icon name="arrow-left" className="h-[22px] w-[22px]" />
          </Link>
          <h1 className="font-display text-headline-lg-mobile text-ink lg:text-headline-lg">
            Find my car
          </h1>
        </header>

        <section className="flex flex-col items-center gap-gutter-md rounded-xl bg-surface p-gutter-lg text-center shadow-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/mascot-helpful.png"
            alt=""
            width={1024}
            height={1024}
            className="h-20 w-20 rounded-lg bg-pale object-cover"
          />
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-headline-md text-ink">
              You&rsquo;re not parked anywhere right now
            </h2>
            <p className="font-sans text-body-md text-ink-variant">
              Save your next spot and PARKY will remember the floor, zone and
              bay for you.
            </p>
          </div>
          <Link
            href="/parking/save"
            className="press inline-flex min-h-12 items-center justify-center gap-gutter-sm rounded-lg bg-berry px-gutter-lg py-3 font-sans text-label-lg text-white shadow-card hover:opacity-95"
          >
            <Icon name="add-location" className="h-5 w-5" strokeWidth={2} />
            <span>Save My Parking</span>
          </Link>
        </section>
      </div>
    </AppShell>
  );
}
