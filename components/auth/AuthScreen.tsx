import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { AuthPanel } from "@/components/auth/AuthPanel";
import { LazyMascotStage } from "@/components/three/LazyStages";

const PILLS = ["Multi-Vehicle Garage", "Bay Photo Notes", "Instant Car Finder"];

export function AuthScreen({
  initialMode,
  next,
  notice,
}: {
  initialMode: "signin" | "signup";
  next?: string;
  notice?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col justify-between gap-gutter-lg bg-canvas lg:grid lg:grid-cols-12 lg:gap-0">
      {/* Desktop brand panel */}
      <section
        aria-label="PARKY introduction"
        className="hidden bg-pale p-gutter-xl lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:gap-gutter-lg"
      >
        <Logo showTagline={false} />

        <div className="mx-auto flex max-w-md flex-col items-center gap-gutter-md text-center">
          <div className="h-52 w-52 overflow-hidden rounded-xl bg-surface shadow-ambient">
            <LazyMascotStage
              mood="wave"
              fallbackSrc="/mascot-wave.png"
              className="h-full w-full"
            />
          </div>
          <h1 className="font-display text-display-lg text-ink">
            Your little parking buddy.
          </h1>
          <p className="font-sans text-body-lg text-ink-variant">
            Park it. Save it. Find it. Keep every vehicle and parking bay photo
            in one cheerful place.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-gutter-sm">
            {PILLS.map((pill) => (
              <span
                key={pill}
                className="rounded-full bg-surface px-3.5 py-1.5 font-sans text-label-sm text-berry shadow-card"
              >
                {pill}
              </span>
            ))}
          </div>
        </div>

        <p className="text-center font-sans text-label-sm text-ink-variant">
          PARKY Consumer Parking Assistant
        </p>
      </section>

      {/* Mobile brand header */}
      <header className="flex flex-col items-center gap-gutter-sm px-page-margin pt-gutter-xl text-center lg:hidden">
        <Logo showTagline={false} />
        <div className="mt-1 h-24 w-24 overflow-hidden rounded-xl bg-surface shadow-card">
          <LazyMascotStage
            mood="wave"
            fallbackSrc="/mascot-wave.png"
            className="h-full w-full"
            hint="Tap me"
          />
        </div>
        <div>
          <h1 className="font-display text-headline-lg-mobile text-ink">
            Welcome back!
          </h1>
          <p className="font-sans text-body-md text-ink-variant">
            Park it. Save it. Find it.
          </p>
        </div>
      </header>

      {/* Auth card — rendered once so ids, labels and forms stay unique */}
      <main
        aria-label="Sign in or create account"
        className="flex items-center justify-center px-page-margin py-gutter-lg lg:col-span-6 lg:p-gutter-xl"
      >
        <div className="flex w-full max-w-md flex-col gap-gutter-md rounded-xl bg-surface p-gutter-lg shadow-ambient lg:p-gutter-xl">
          <div className="hidden flex-col gap-1 lg:flex">
            <h2 className="font-display text-headline-lg text-ink">
              Welcome back!
            </h2>
            <p className="font-sans text-body-md text-ink-variant">
              Sign in or create an account to sync your garage.
            </p>
          </div>

          <AuthPanel
            initialMode={initialMode}
            next={next}
            notice={notice}
            showBackLink
          />
        </div>
      </main>

      {/* Mobile back link */}
      <footer className="pb-gutter-xl text-center lg:hidden">
        <Link
          href="/"
          className="font-sans text-label-sm text-berry hover:underline"
        >
          Back to Onboarding
        </Link>
      </footer>
    </div>
  );
}
