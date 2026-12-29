import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Profile" };

export default function AccountPage() {
  return (
    <ComingSoon
      title="Profile"
      copy="Your details, preferences and parking buddies."
      icon="person"
      nextPath="/account"
    />
  );
}
