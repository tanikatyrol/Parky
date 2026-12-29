import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { AuthPanel } from "@/components/auth/AuthPanel";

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
    <>
      {/* Mobile */}
      <div className="flex min-h-dvh flex-col justify-between gap-gutter-lg bg-canvas px-page-margin py-gutter-xl lg:hidden">
        <header className="flex flex-col items-center gap-gutter-sm text-center">
          <Logo showTagline={false} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/mascot-wave.png"
            alt="PARKY waving hello"
            width={1024}
            height={1024}
            className="mt-1 h-24 w-24 rounded-xl bg-surface object-cover shadow-card"
          />
          <div>
            <h1 className="font-display text-headline-lg-mobile text-ink">
              Welcome back!
            </h1>
            <p className="font-sans text-body-md text-ink-variant">
              Park it. Save it. Find it.
            </p>
          </div>
        </header>

        <main className="rounded-xl bg-surface p-gutter-lg shadow-ambient">
          <AuthPanel initialMode={initialMode} next={next} notice={notice} />
        </main>

        <footer className="text-center">
          <Link
            href="/"
            className="font-sans text-label-sm text-berry hover:underline"
          >
            Back to Onboarding
          </Link>
        </footer>
      </div>

      {/* Desktop */}
      <div className="hidden min-h-dvh lg:grid lg:grid-cols-12">
        <section
          aria-label="PARKY introduction"
          className="flex flex-col justify-between gap-gutter-lg bg-pale p-gutter-xl lg:col-span-6"
        >
          <Logo showTagline={false} />

          <div className="mx-auto flex max-w-md flex-col items-center gap-gutter-md text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascot-wave.png"
              alt="PARKY waving hello"
              width={1024}
              height={1024}
              className="h-44 w-44 rounded-xl bg-surface object-cover shadow-ambient"
            />
            <h1 className="font-display text-display-lg text-ink">
              Your little parking buddy.
            </h1>
            <p className="font-sans text-body-lg text-ink-variant">
              Park it. Save it. Find it. Keep every vehicle and parking bay
              photo in one cheerful place.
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

        <main className="flex items-center justify-center p-gutter-xl lg:col-span-6">
          <div className="flex w-full max-w-md flex-col gap-gutter-md rounded-xl bg-surface p-gutter-xl shadow-ambient">
            <div className="flex flex-col gap-1">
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
      </div>
    </>
  );
}
