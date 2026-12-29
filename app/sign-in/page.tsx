import { AuthScreen } from "@/components/auth/AuthScreen";

export const metadata = {
  title: "Sign in",
  description:
    "Sign in to PARKY to see your garage, parking sessions and saved spots.",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;

  return (
    <AuthScreen
      initialMode="signin"
      next={next}
      notice={
        error === "link_expired" ? (
          <p
            role="alert"
            className="rounded-md border border-error/30 bg-canvas px-3.5 py-2.5 font-sans text-body-md text-error"
          >
            That link has expired. Try signing in, or request a new reset email.
          </p>
        ) : undefined
      }
    />
  );
}
