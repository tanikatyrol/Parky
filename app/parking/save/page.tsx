import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Save My Parking" };

export default function SaveParkingPage() {
  return (
    <ComingSoon
      title="Save My Parking"
      copy="Capture the floor, zone and bay in a few taps."
      icon="add-location"
      nextPath="/parking/save"
    />
  );
}
