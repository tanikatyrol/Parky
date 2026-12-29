import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in and I'll show you exactly where you parked."
      footer={
        <Link href="/" className="font-sans text-label-lg text-berry hover:underline">
          Back to intro
        </Link>
      }
    >
      {error === "link_expired" ? (
        <p
          role="alert"
          className="mb-4 rounded-[14px] border border-[#FFDAD6] bg-[#FFF3F1] px-3.5 py-2.5 font-sans text-body-md text-[#93000A]"
        >
          That link has expired. Try signing in, or request a new reset email.
        </p>
      ) : null}
      <SignInForm next={next} />
    </AuthShell>
  );
}
