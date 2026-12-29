import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Add Vehicle" };

export default function AddVehiclePage() {
  return (
    <ComingSoon
      title="Add Vehicle"
      copy="Name your ride, add the plate and PARKY will remember it."
      icon="plus"
      nextPath="/garage/new"
    />
  );
}
