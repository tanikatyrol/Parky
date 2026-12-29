"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ParkyMark } from "@/components/brand/Logo";

type Step = {
  id: number;
  label: string;
  nav: string;
  title: string;
  copy: string;
  img: string;
  cta: string;
};

const steps: Step[] = [
  {
    id: 0,
    label: "01",
    nav: "Meet PARKY",
    title: "Never forget where you parked again!",
    copy: "Meet PARKY, your little parking buddy. I'll help you remember exactly where your car is.",
    img: "/mascot-hero.png",
    cta: "Continue",
  },
  {
    id: 1,
    label: "02",
    nav: "Save Spot",
    title: "Save your parking spot.",
    copy: "Remember your parking floor, zone, bay and location with just a few taps.",
    img: "/mascot-wave.png",
    cta: "Continue",
  },
  {
    id: 2,
    label: "03",
    nav: "Find Car",
    title: "Your car is never far away.",
    copy: "Whenever you're ready to leave, PARKY will help you find your way back.",
    img: "/mascot-helpful.png",
    cta: "Get Started",
  },
];

function ArrowForward({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4.5 12h14m-5.5-6 6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function OnboardingShowcase() {
  const router = useRouter();
  const [current, setCurrent] = useState(0);
  const step = steps[current];
  const isLast = current === steps.length - 1;

  const advance = useCallback(() => {
    if (isLast) {
      router.push("/sign-up");
      return;
    }
    setCurrent((index) => Math.min(index + 1, steps.length - 1));
  }, [isLast, router]);

  return (
    <>
      {/* ---------------- Mobile (390px design) ---------------- */}
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between gap-gutter-lg bg-canvas px-page-margin py-gutter-lg lg:hidden">
        <header className="flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-pale text-berry shadow-card">
              <ParkyMark className="h-5 w-5" />
            </span>
            <Link href="/" aria-label="PARKY home">
              <span className="font-display text-headline-md text-ink">
                PARKY
              </span>
            </Link>
          </div>
          <Link
            href="/sign-in"
            className="rounded-full px-3 py-2 font-sans text-label-lg text-berry transition-colors duration-[120ms] ease-out hover:bg-pale"
          >
            Skip
          </Link>
        </header>

        <main
          id="onboarding-step-panel-mobile"
          role="tabpanel"
          className="my-auto flex flex-col items-center gap-gutter-lg text-center"
        >
          <div className="flex aspect-square w-full max-w-[300px] items-center justify-center overflow-hidden rounded-xl bg-surface p-gutter-md shadow-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              id="onboarding-mascot"
              src={step.img}
              alt="Happy PARKY 3D car and parking pin mascot waving hello"
              width={1024}
              height={1024}
              fetchPriority={current === 0 ? "high" : "auto"}
              className="h-full w-full rounded-lg object-cover"
            />
          </div>

          <div className="flex max-w-xs flex-col items-center gap-gutter-sm">
            <h1 className="font-display text-display-lg-mobile text-ink text-balance">
              {step.title}
            </h1>
            <p className="font-sans text-body-lg text-ink-variant text-pretty">
              {step.copy}
            </p>
          </div>

          <div
            className="flex items-center justify-center"
            role="tablist"
            aria-label="Onboarding steps"
          >
            {steps.map((item) => {
              const active = item.id === current;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="onboarding-step-panel-mobile"
                  aria-label={`Step ${item.id + 1}`}
                  onClick={() => setCurrent(item.id)}
                  className="flex h-11 min-w-11 items-center justify-center px-2"
                >
                  <span
                    className={`block transition-colors duration-[120ms] ease-out ${
                      active
                        ? "h-2.5 w-7 rounded-full bg-berry"
                        : "h-2.5 w-2.5 rounded-full bg-pale-high"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </main>

        <footer className="flex w-full flex-col items-center gap-gutter-md pb-gutter-sm">
          <button
            id="onboarding-cta"
            type="button"
            onClick={advance}
            className="press inline-flex min-h-[52px] w-full items-center justify-center gap-gutter-sm rounded-lg bg-berry px-gutter-lg py-3.5 font-sans text-label-lg text-white shadow-card transition-opacity duration-[120ms] ease-out hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-berry"
          >
            <span>{step.cta}</span>
            <ArrowForward className="h-5 w-5" />
          </button>

          <p className="font-sans text-body-md text-ink-variant">
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="font-sans text-label-lg text-berry underline-offset-2 hover:underline"
            >
              Log in
            </Link>
          </p>
        </footer>
      </div>

      {/* ---------------- Desktop (1280px design) ---------------- */}
      <div className="hidden min-h-dvh flex-col bg-canvas lg:flex">
        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between gap-gutter-lg px-gutter-lg py-gutter-lg lg:px-gutter-xl">
          {/* Top brand & auth bar */}
          <header className="flex items-center justify-between gap-gutter-md">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-gutter-sm"
              aria-label="PARKY home"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-pale text-berry shadow-card">
                <ParkyMark className="h-[22px] w-[22px]" />
              </span>
              <span className="flex flex-col">
                <span className="font-display text-headline-md text-ink">
                  PARKY
                </span>
                <span className="font-sans text-label-sm text-ink-variant">
                  Your little parking buddy
                </span>
              </span>
            </Link>

            <div className="flex items-center gap-gutter-sm">
              <Link
                href="/sign-in"
                className="rounded-full px-4 py-2 font-sans text-label-lg text-berry transition-colors hover:bg-pale"
              >
                Skip
              </Link>
              <Link
                href="/sign-in"
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-surface px-5 font-sans text-label-lg text-berry shadow-card transition-colors hover:bg-pale"
              >
                Log in
              </Link>
            </div>
          </header>

          {/* Main split showcase */}
          <main
            id="onboarding-step-panel-desktop"
            role="tabpanel"
            className="my-auto grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-12"
          >
            {/* Mascot illustration card */}
            <div className="flex items-center justify-center lg:col-span-6">
              <div className="flex aspect-square w-full max-w-md items-center justify-center overflow-hidden rounded-xl bg-surface p-gutter-lg shadow-ambient">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={step.img}
                  alt={`PARKY mascot — ${step.nav}`}
                  width={1024}
                  height={1024}
                  fetchPriority={current === 0 ? "high" : "auto"}
                  className="h-full w-full rounded-lg object-contain"
                />
              </div>
            </div>

            {/* Copy, stepper & actions */}
            <div className="flex max-w-lg flex-col items-start gap-gutter-lg lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-pale px-3 py-1 font-sans text-label-sm text-berry">
                Park it. Save it. Find it.
              </span>

              <div className="flex flex-col gap-gutter-sm">
                <h1 className="font-display text-display-lg text-ink text-balance">
                  {step.title}
                </h1>
                <p className="font-sans text-body-lg text-ink-variant text-pretty">
                  {step.copy}
                </p>
              </div>

              {/* Step selector pills */}
              <div
                className="grid w-full grid-cols-3 gap-gutter-sm"
                role="tablist"
                aria-label="Onboarding steps"
              >
                {steps.map((item) => {
                  const active = item.id === current;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls="onboarding-step-panel-desktop"
                      onClick={() => setCurrent(item.id)}
                      className={`rounded-lg bg-surface p-3 text-left transition-colors duration-[120ms] ${
                        active
                          ? "border-2 border-berry shadow-card"
                          : "border border-line hover:bg-pale"
                      }`}
                    >
                      <span
                        className={`block font-sans text-label-sm ${
                          active ? "text-berry" : "text-ink-variant"
                        }`}
                      >
                        {item.label}
                      </span>
                      <span className="block font-sans text-title-md text-ink">
                        {item.nav}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Primary CTA & login link */}
              <div className="flex w-full flex-wrap items-center gap-gutter-md pt-2">
                <button
                  type="button"
                  onClick={advance}
                  className="press inline-flex min-h-12 items-center justify-center gap-gutter-sm rounded-lg bg-berry px-gutter-xl py-3.5 font-sans text-label-lg text-white shadow-card transition-opacity hover:opacity-95"
                >
                  <span>{step.cta}</span>
                  <ArrowForward className="h-5 w-5" />
                </button>

                <p className="font-sans text-body-md text-ink-variant">
                  Already have an account?{" "}
                  <Link
                    href="/sign-in"
                    className="font-sans text-label-lg text-berry hover:underline"
                  >
                    Log in
                  </Link>
                </p>
              </div>
            </div>
          </main>

          <footer className="flex items-center justify-between border-t border-line pt-gutter-md text-ink-variant">
            <span className="font-sans text-label-sm">
              PARKY — Your little parking buddy
            </span>
            <span className="hidden font-sans text-label-sm sm:inline">
              My Garage • Save Parking • Find My Car
            </span>
          </footer>
        </div>
      </div>
    </>
  );
}
