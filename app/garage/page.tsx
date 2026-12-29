import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "My Garage" };

export default function GaragePage() {
  return (
    <ComingSoon
      title="My Garage"
      copy="Every car you park, in one tidy place."
      icon="car"
      nextPath="/garage"
    />
  );
}
