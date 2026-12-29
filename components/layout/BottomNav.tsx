"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  {
    href: "/home",
    label: "Home",
    match: ["/home"],
    icon: (
      <path
        d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    ),
  },
  {
    href: "/garage",
    label: "My Garage",
    match: ["/garage"],
    icon: (
      <path
        d="M4.5 16.5v-6l2.2-4.2A2 2 0 0 1 8.5 5h7a2 2 0 0 1 1.8 1.3l2.2 4.2v6M4.5 12h15M7.5 16.5h-1m10 0h1"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    href: "/parking/save",
    label: "Save Parking",
    match: ["/parking/save"],
    icon: (
      <path
        d="M12 5v14M5 12h14"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    ),
  },
  {
    href: "/history",
    label: "My Parking",
    match: ["/history", "/parking"],
    icon: (
      <path
        d="M12 7v5l3 2M12 21a9 9 0 1 1 9-9 9 9 0 0 1-9 9Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    href: "/account",
    label: "Account",
    match: ["/account"],
    icon: (
      <>
        <circle cx="12" cy="9" r="3.2" stroke="currentColor" strokeWidth="1.7" />
        <path
          d="M5 20c1.2-3.2 4-5 7-5s5.8 1.8 7 5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </>
    ),
  },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto flex w-full max-w-app items-stretch justify-between px-2">
        {items.map((item, index) => {
          const active = item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
          const isCenter = index === 2;

          if (isCenter) {
            return (
              <li key={item.href} className="flex">
                <Link
                  href={item.href}
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  className="press -mt-5 flex flex-col items-center gap-1 px-2 pb-2 pt-0"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-pink text-white shadow-ambient ring-4 ring-canvas transition-colors hover:bg-pink/90">
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-6 w-6">
                      {item.icon}
                    </svg>
                  </span>
                  <span className="font-sans text-[11px] font-semibold leading-4 text-berry">
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          }

          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`press flex h-full flex-col items-center justify-center gap-1 px-1 py-2.5 text-[11px] font-semibold leading-4 transition-colors ${
                  active ? "text-berry" : "text-ink-secondary hover:text-ink"
                }`}
              >
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-[22px] w-[22px]">
                  {item.icon}
                </svg>
                <span className="truncate">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
