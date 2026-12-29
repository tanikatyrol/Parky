import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Vehicle Details" };

export default async function VehicleDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <ComingSoon
      title="Vehicle Details"
      copy="Everything about this ride, plus where it was last parked."
      icon="car"
      nextPath={`/garage/${id}`}
    />
  );
}
