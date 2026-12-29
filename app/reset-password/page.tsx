import { AuthShell } from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata = {
  title: "Set a new password",
  description: "Choose a new password for your PARKY account.",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Set a new password"
      subtitle="Pick something you'll remember — I'll keep your spots safe."
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
