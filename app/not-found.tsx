import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { Logo } from "@/components/brand/Logo";

export const metadata = {
  title: "Page not found",
  description: "That page isn't part of PARKY.",
};

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-gutter-lg bg-canvas px-page-margin py-gutter-xl text-center">
      <Logo showTagline={false} />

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
            This page parked somewhere else
          </h1>
          <p className="font-sans text-body-md text-ink-variant">
            We couldn&rsquo;t find that screen. Let&rsquo;s get you back to
            somewhere useful.
          </p>
        </div>

        <div className="flex w-full flex-col gap-gutter-sm sm:flex-row">
          <Link
            href="/home"
            className="press inline-flex min-h-12 flex-1 items-center justify-center gap-gutter-sm rounded-lg bg-berry px-gutter-lg py-3 font-sans text-label-lg text-white shadow-card hover:bg-berry-600"
          >
            <Icon name="home" className="h-5 w-5" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg bg-pale px-gutter-lg py-3 font-sans text-label-lg text-berry hover:bg-pale-high"
          >
            Onboarding
          </Link>
        </div>
      </div>

      <p className="font-sans text-label-sm text-ink-variant">
        PARKY · Your little parking buddy
      </p>
    </div>
  );
}
