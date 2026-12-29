import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata = {
  title: "Reset password",
  description: "Request a password reset link for your PARKY account.",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Forgot password?"
      subtitle="Pop in your email and I'll send you a link to set a new one."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
