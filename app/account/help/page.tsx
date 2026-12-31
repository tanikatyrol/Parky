import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { HelpView } from "@/components/account/HelpView";
import { requireShellUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Help & Support",
  description:
    "How PARKY works, what it stores, and where to report a problem.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function HelpPage() {
  const shellUser = await requireShellUser("/account/help");
  return (
    <AppShell user={shellUser}>
      <HelpView />
    </AppShell>
  );
}
