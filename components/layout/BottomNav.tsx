"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/icons/Icon";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import type { TranslationKey } from "@/lib/i18n/strings";

type NavItem = {
  href: string;
  labelKey: TranslationKey;
  icon: IconName;
  match: string[];
};

const items: NavItem[] = [
  { href: "/home", labelKey: "nav.home", icon: "home", match: ["/home"] },
  { href: "/garage", labelKey: "nav.garage", icon: "car", match: ["/garage"] },
  {
    href: "/parking/save",
    labelKey: "nav.save",
    icon: "add-location",
    match: ["/parking/save"],
  },
  {
    href: "/history",
    labelKey: "nav.parking",
    icon: "history",
    match: ["/history"],
  },
  {
    href: "/account",
    labelKey: "nav.profile",
    icon: "person",
    match: ["/account"],
  },
];

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useLanguage();

  return (
    <nav
      aria-label={t("nav.primary")}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface shadow-soft lg:hidden"
    >
      <div className="mx-auto grid h-[72px] max-w-md grid-cols-5 items-center px-gutter-sm pb-[env(safe-area-inset-bottom)]">
        {items.map((item) => {
          const active = item.match.some(
            (m) => pathname === m || pathname.startsWith(`${m}/`),
          );
          const isCenter = item.icon === "add-location";

          if (isCenter) {
            return (
              <div
                key={item.href}
                className="-mt-6 flex flex-col items-center justify-center"
              >
                <Link
                  href={item.href}
                  aria-label={t("nav.saveParking")}
                  aria-current={active ? "page" : undefined}
                  className="press flex h-14 w-14 items-center justify-center rounded-full bg-berry text-white shadow-ambient hover:opacity-95"
                >
                  <Icon
                    name="add-location"
                    className="h-[26px] w-[26px]"
                    strokeWidth={2}
                  />
                </Link>
                <span className="mt-1 font-sans text-label-sm font-semibold text-berry">
                  {t(item.labelKey)}
                </span>
              </div>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 font-sans text-label-sm font-semibold transition-colors duration-[120ms] ${
                active ? "text-berry" : "text-ink-variant hover:text-berry"
              }`}
            >
              <Icon name={item.icon} className="h-[22px] w-[22px]" />
              <span className="truncate">{t(item.labelKey)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
