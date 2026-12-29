import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = {
  title: "Edit Vehicle",
  description: "Update this vehicle's nickname, plate or colour.",
  robots: { index: false, follow: false },
};

export default async function EditVehiclePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <ComingSoon
      title="Edit Vehicle"
      copy="Update the nickname, plate or colour of this ride."
      icon="car"
      nextPath={`/garage/${id}/edit`}
    />
  );
}
