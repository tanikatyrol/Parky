import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { AddVehicleForm } from "@/components/garage/AddVehicleForm";
import { Icon } from "@/components/icons/Icon";
import { createClient } from "@/lib/supabase/server";
import { requireSession } from "@/lib/session";
import { getTranslator } from "@/lib/i18n/server";
import type { Vehicle } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslator();
  return {
    title: t("garage.editVehicle"),
    description: t("garage.editSubtitle", { name: "" }).trim(),
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

export default async function EditVehiclePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { shellUser } = await requireSession(`/garage/${id}/edit`);
  const { t } = await getTranslator();

  const supabase = await createClient();
  const { data } = await supabase
    .from("vehicles")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  const vehicle = (data ?? null) as Vehicle | null;
  if (!vehicle) notFound();

  const name = vehicle.nickname?.trim() || `${vehicle.make} ${vehicle.model}`;

  return (
    <AppShell user={shellUser}>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-gutter-lg">
        <header className="flex items-center gap-gutter-sm lg:gap-gutter-md">
          <Link
            href={`/garage/${vehicle.id}`}
            aria-label={t("garage.backToVehicle", { name })}
            className="press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink shadow-card transition-colors duration-[120ms] hover:bg-pale"
          >
            <Icon name="arrow-left" className="h-[22px] w-[22px]" />
          </Link>

          <div className="flex min-w-0 flex-col">
            <h1 className="font-display text-headline-lg-mobile text-ink lg:text-headline-lg">
              {t("garage.editTitle")}
            </h1>
            <p className="truncate font-sans text-body-md text-ink-variant lg:text-body-lg">
              {t("garage.editSubtitle", { name })}
            </p>
          </div>
        </header>

        <AddVehicleForm vehicle={vehicle} />
      </div>
    </AppShell>
  );
}
