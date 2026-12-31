import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import {
  VehicleDetailsView,
  type HistoryRow,
} from "@/components/garage/VehicleDetailsView";
import { createClient } from "@/lib/supabase/server";
import { requireSession } from "@/lib/session";
import { getTranslator } from "@/lib/i18n/server";
import type { Vehicle } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslator();
  return {
    title: t("garage.detailsTitle"),
    description: t("garage.historyFor", { name: "" }).trim(),
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

export default async function VehicleDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { shellUser } = await requireSession(`/garage/${id}`);

  const supabase = await createClient();

  const { data: vehicleData } = await supabase
    .from("vehicles")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  const vehicle = (vehicleData ?? null) as Vehicle | null;
  if (!vehicle) notFound();

  const [historyResult, countResult] = await Promise.all([
    supabase
      .from("parking_sessions")
      .select(
        "id, place_name, address, floor_level, note, bay_code, started_at, ended_at",
      )
      .eq("vehicle_id", vehicle.id)
      .order("started_at", { ascending: false })
      .limit(3),
    supabase
      .from("parking_sessions")
      .select("id", { count: "exact", head: true })
      .eq("vehicle_id", vehicle.id),
  ]);

  const history = (historyResult.data ?? []) as HistoryRow[];
  const totalSessions = countResult.count ?? history.length;

  return (
    <AppShell user={shellUser}>
      <VehicleDetailsView
        vehicle={vehicle}
        history={history}
        totalSessions={totalSessions}
      />
    </AppShell>
  );
}
