"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { Avatar } from "@/components/layout/Avatar";
import { Icon, type IconName } from "@/components/icons/Icon";

type NavItem = {
  href: string;
  label: string;
  icon: IconName;
  match: string[];
  primary?: boolean;
};

const items: NavItem[] = [
  { href: "/home", label: "Home", icon: "home", match: ["/home"] },
  { href: "/garage", label: "My Garage", icon: "car", match: ["/garage"] },
  {
    href: "/parking/save",
    label: "Save Parking",
    icon: "add-location",
    match: ["/parking/save"],
    primary: true,
  },
  {
    href: "/history",
    label: "My Parking",
    icon: "history",
    match: ["/history"],
  },
  { href: "/account", label: "Profile", icon: "person", match: ["/account"] },
];

export function SideNav({
  user,
}: {
  user: { name: string; email: string; avatarUrl: string | null };
}) {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Sidebar"
      className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col justify-between gap-gutter-lg border-r border-line bg-surface p-gutter-lg lg:flex"
    >
      <div className="flex flex-col gap-gutter-lg">
        <Logo size="md" href="/home" />

        <nav aria-label="Primary">
          <ul className="flex flex-col gap-gutter-xs">
            {items.map((item) => {
              const active = item.match.some(
                (m) => pathname === m || pathname.startsWith(`${m}/`),
              );

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-md px-3.5 py-3 font-sans text-label-lg transition-colors duration-[120ms] ${
                      item.primary
                        ? "my-1 bg-berry text-white shadow-card hover:opacity-95"
                        : active
                          ? "bg-pale text-berry"
                          : "text-ink-variant hover:bg-pale hover:text-berry"
                    }`}
                  >
                    <Icon name={item.icon} className="h-5 w-5" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <Link
        href="/account"
        className="flex items-center gap-gutter-sm rounded-lg bg-canvas p-3 transition-colors hover:bg-pale"
      >
        <Avatar
          src={user.avatarUrl}
          name={user.name}
          email={user.email}
          className="h-10 w-10"
          textClassName="text-[13px]"
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-sans text-title-md font-bold text-ink">
            {user.name}
          </span>
          <span className="block truncate font-sans text-label-sm text-ink-variant">
            {user.email}
          </span>
        </span>
      </Link>
    </aside>
  );
}
