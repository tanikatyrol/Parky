"use client";

import Link from "next/link";
import { Icon, type IconName } from "@/components/icons/Icon";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import type { TranslationKey } from "@/lib/i18n/strings";

const actions: {
  href: string;
  icon: IconName;
  titleKey: TranslationKey;
  copyKey: TranslationKey;
}[] = [
  {
    href: "/nearby",
    icon: "pin",
    titleKey: "home.nearbyTitle",
    copyKey: "home.nearbyCopy",
  },
  {
    href: "/parking/active",
    icon: "car",
    titleKey: "home.whereTitle",
    copyKey: "home.whereCopy",
  },
];

export function QuickActions() {
  const { t } = useLanguage();

  return (
    <section
      aria-label={t("home.quickAria")}
      className="grid grid-cols-2 items-stretch gap-gutter-md lg:col-span-5 lg:grid-cols-1 lg:grid-rows-2"
    >
      {actions.map((action) => (
        <Link
          key={action.href}
          href={action.href}
          className="press flex h-full flex-col justify-between gap-gutter-sm rounded-xl bg-surface p-gutter-md shadow-card transition-colors duration-[120ms] hover:bg-pale focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-berry lg:flex-row lg:items-center lg:justify-start lg:gap-gutter-md lg:p-gutter-lg"
        >
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-pale text-berry lg:h-12 lg:w-12">
            <Icon name={action.icon} className="h-6 w-6" />
          </span>
          <span className="flex flex-col gap-1">
            <span className="font-sans text-title-md text-ink">
              {t(action.titleKey)}
            </span>
            <span className="font-sans text-body-md text-ink-variant">
              {t(action.copyKey)}
            </span>
          </span>
        </Link>
      ))}
    </section>
  );
}
