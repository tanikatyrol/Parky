import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignUpForm } from "@/components/auth/SignUpForm";

export const metadata = { title: "Create account" };

export default function SignUpPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Your little parking buddy is ready when you are."
      footer={
        <Link href="/" className="font-sans text-label-lg text-berry hover:underline">
          Back to intro
        </Link>
      }
    >
      <SignUpForm />
    </AuthShell>
  );
}
