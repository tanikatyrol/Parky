import { redirect } from "next/navigation";
import { OnboardingShowcase } from "@/components/onboarding/OnboardingShowcase";
import { getSessionUser } from "@/lib/supabase/server";

export const metadata = {
  title: "Welcome",
  description:
    "Park it. Save it. Find it. Meet PARKY, your little parking buddy.",
};

export default async function OnboardingPage() {
  const user = await getSessionUser();
  if (user) redirect("/home");

  return <OnboardingShowcase />;
}
