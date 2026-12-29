import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-dvh flex-col bg-canvas">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-64 bg-gradient-to-b from-pale to-transparent"
      />

      <header className="relative z-10 mx-auto w-full max-w-[1152px] px-page-margin pt-6 lg:px-8 lg:pt-8">
        <Logo />
      </header>

      <main className="relative z-10 flex flex-1 items-start justify-center px-page-margin py-8 lg:items-center lg:py-12">
        <div className="w-full max-w-[448px]">
          <div className="mb-6 flex flex-col gap-2 lg:mb-7">
            <h1 className="font-display text-headline-lg-mobile text-ink lg:text-headline-lg">
              {title}
            </h1>
            <p className="font-sans text-body-md text-ink-variant">
              {subtitle}
            </p>
          </div>

          <div className="rounded-xl bg-surface p-5 shadow-soft lg:p-6">
            {children}
          </div>

          {footer ? <div className="mt-5 text-center">{footer}</div> : null}
        </div>
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-[1152px] px-page-margin pb-6 lg:px-8">
        <p className="text-center font-sans text-label-sm font-medium text-ink-variant">
          PARKY · Your little parking buddy
        </p>
      </footer>

      <p className="sr-only">
        <Link href="/">Back to PARKY</Link>
      </p>
    </div>
  );
}

export function FormNotice({
  tone,
  children,
}: {
  tone: "error" | "success";
  children: React.ReactNode;
}) {
  const styles =
    tone === "error"
      ? "border-[#FFDAD6] bg-[#FFF3F1] text-[#93000A]"
      : "border-[#C8EBDC] bg-[#F1FBF6] text-[#12634A]";
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-[14px] border px-3.5 py-2.5 font-sans text-body-md ${styles}`}
    >
      {children}
    </p>
  );
}

export function SubmitButton({
  pending,
  children,
}: {
  pending: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn-primary press h-[52px] w-full"
    >
      {pending ? (
        <>
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
          />
          <span>Just a moment…</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
