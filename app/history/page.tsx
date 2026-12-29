import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "My Parking" };

export default function HistoryPage() {
  return (
    <ComingSoon
      title="My Parking"
      copy="Your full parking history, ready when you need it."
      icon="history"
      nextPath="/history"
    />
  );
}
