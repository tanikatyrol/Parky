"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Icon } from "@/components/icons/Icon";

export default function GlobalRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-gutter-lg bg-canvas px-page-margin py-gutter-xl text-center">
      <div className="flex w-full max-w-md flex-col items-center gap-gutter-md rounded-xl bg-surface p-gutter-lg shadow-ambient">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/mascot-helpful.png"
          alt=""
          width={512}
          height={512}
          className="h-24 w-24 rounded-lg bg-pale object-cover"
        />
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-headline-lg-mobile text-ink lg:text-headline-lg">
            PARKY hit a speed bump
          </h1>
          <p className="font-sans text-body-md text-ink-variant">
            Something went wrong loading this screen. Try again — your saved
            spots are safe.
          </p>
          {error.digest ? (
            <p className="font-mono text-mono-md text-ink-variant">
              Ref {error.digest}
            </p>
          ) : null}
        </div>

        <div className="flex w-full flex-col gap-gutter-sm sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="press inline-flex min-h-12 flex-1 items-center justify-center gap-gutter-sm rounded-lg bg-berry px-gutter-lg py-3 font-sans text-label-lg text-white shadow-card hover:bg-berry-600"
          >
            <Icon name="arrow-right" className="h-5 w-5" />
            <span>Try again</span>
          </button>
          <Link
            href="/home"
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg bg-pale px-gutter-lg py-3 font-sans text-label-lg text-berry hover:bg-pale-high"
          >
            Back to Home
          </Link>
        </div>
      </div>

      <p className="font-sans text-label-sm text-ink-variant">
        PARKY · Your little parking buddy
      </p>
    </div>
  );
}
