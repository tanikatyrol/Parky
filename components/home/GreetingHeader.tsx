"use client";

import Link from "next/link";
import { Avatar } from "@/components/layout/Avatar";
import { Icon } from "@/components/icons/Icon";
import { useLanguage } from "@/components/i18n/LanguageProvider";

export function GreetingHeader({
  firstName,
  name,
  email,
  avatarUrl,
}: {
  firstName: string;
  name: string;
  email: string;
  avatarUrl: string | null;
}) {
  const { t } = useLanguage();

  return (
    <header className="flex items-center justify-between gap-gutter-md">
      <div className="flex min-w-0 items-center gap-gutter-sm lg:gap-gutter-md">
        <Avatar
          src={avatarUrl}
          name={name}
          email={email}
          className="h-12 w-12 lg:hidden"
          textClassName="text-[15px]"
        />

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/mascot-wave.png"
          alt=""
          width={1024}
          height={1024}
          className="hidden h-14 w-14 shrink-0 rounded-full bg-surface object-cover shadow-card lg:block"
        />

        <div className="min-w-0">
          <h1 className="truncate font-display text-headline-lg-mobile text-ink lg:text-headline-lg">
            {t("home.greeting", { name: firstName })}
          </h1>
          <p className="font-sans text-body-md text-ink-variant lg:text-body-lg">
            {t("home.subtitle")}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-gutter-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/mascot-wave.png"
          alt="PARKY waving hello"
          width={1024}
          height={1024}
          className="h-10 w-10 rounded-full bg-surface object-cover shadow-card lg:hidden"
        />

        <Link
          href="/account"
          aria-label={t("home.notifications")}
          className="press relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink shadow-card transition-colors duration-[120ms] hover:bg-pale lg:h-12 lg:w-12"
        >
          <Icon name="bell" className="h-[22px] w-[22px]" />
          <span
            aria-hidden="true"
            className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full bg-pink ring-2 ring-surface lg:right-3 lg:top-3"
          />
        </Link>
      </div>
    </header>
  );
}
