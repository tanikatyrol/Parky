import type { SVGProps } from "react";

export type IconName =
  | "home"
  | "car"
  | "pin"
  | "bell"
  | "history"
  | "person"
  | "add-location"
  | "arrow-right"
  | "plus"
  | "check"
  | "clock"
  | "chevron-right"
  | "bookmark"
  | "heart"
  | "shield"
  | "logout"
  | "settings"
  | "help"
  | "directions"
  | "images"
  | "close"
  | "search"
  | "locate"
  | "circle"
  | "check-circle"
  | "camera"
  | "upload"
  | "arrow-left"
  | "eye"
  | "edit"
  | "trash"
  | "sparkle"
  | "globe"
  | "smartphone"
  | "eye-off";

const paths: Record<IconName, React.ReactNode> = {
  home: (
    <path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8.5Z" />
  ),
  car: (
    <>
      <path d="M4.5 16.5v-5.2l2.2-4.2A2 2 0 0 1 8.5 6h7a2 2 0 0 1 1.8 1.1l2.2 4.2v5.2" />
      <path d="M4.5 11.9h15" />
      <path d="M7.5 16.5h-1m10 0h1" />
      <circle cx="7.6" cy="16.6" r="1.4" />
      <circle cx="16.4" cy="16.6" r="1.4" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s6.6-5.3 6.6-10.6A6.6 6.6 0 0 0 5.4 10.4C5.4 15.7 12 21 12 21Z" />
      <circle cx="12" cy="10.2" r="2.4" />
    </>
  ),
  bell: (
    <>
      <path d="M18 15.6V11a6 6 0 1 0-12 0v4.6L4.4 18.2h15.2L18 15.6Z" />
      <path d="M9.6 18.2a2.4 2.4 0 0 0 4.8 0" />
    </>
  ),
  history: (
    <>
      <path d="M12 21a9 9 0 1 1 9-9 9 9 0 0 1-9 9Z" />
      <path d="M12 7.4V12l3.1 2" />
    </>
  ),
  person: (
    <>
      <circle cx="12" cy="9" r="3.2" />
      <path d="M5 20c1.2-3.2 4-5 7-5s5.8 1.8 7 5" />
    </>
  ),
  "add-location": (
    <>
      <path d="M12 21s6.6-5.3 6.6-10.6A6.6 6.6 0 0 0 5.4 10.4C5.4 15.7 12 21 12 21Z" />
      <path d="M12 7.6v5.2M9.4 10.2h5.2" />
    </>
  ),
  "arrow-right": <path d="M4.5 12h14m-5.5-6 6 6-6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m5 12.4 4.6 4.6L19 7.6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M12 7.6V12l3 1.9" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  "chevron-right": <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />,
  bookmark: (
    <path d="M6.6 4.5h10.8a1.2 1.2 0 0 1 1.2 1.2v14.1l-6.6-4.2-6.6 4.2V5.7a1.2 1.2 0 0 1 1.2-1.2Z" />
  ),
  heart: (
    <path d="M12 20S3.8 15.4 3.8 9.9A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 8.2 2.3C20.2 15.4 12 20 12 20Z" />
  ),
  shield: (
    <>
      <path d="M12 3.4 19 6v5.4c0 4.2-2.9 7.6-7 9.2-4.1-1.6-7-5-7-9.2V6l7-2.6Z" />
      <path d="m9.2 11.8 2 2 3.6-3.8" />
    </>
  ),
  logout: (
    <>
      <path d="M14.4 4.6H6.6a1.6 1.6 0 0 0-1.6 1.6v11.6a1.6 1.6 0 0 0 1.6 1.6h7.8" />
      <path d="M15.4 12h5.2m-3-3 3 3-3 3" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="2.8" />
      <path d="M12 3.6v2M12 18.4v2M4.6 12h2M17.4 12h2M6.8 6.8l1.4 1.4M15.8 15.8l1.4 1.4M17.2 6.8l-1.4 1.4M8.2 15.8l-1.4 1.4" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M9.8 9.4a2.3 2.3 0 1 1 3.1 2.2c-.6.3-.9.8-.9 1.5v.4" />
      <path d="M12 16.6h.01" />
    </>
  ),
  directions: (
    <>
      <path d="M12 3.4 20.6 12 12 20.6 3.4 12 12 3.4Z" />
      <path d="M10.2 14v-1.8a1.6 1.6 0 0 1 1.6-1.6h2.6" />
      <path d="m13 9 1.8 1.6-1.8 1.6" />
    </>
  ),
  images: (
    <>
      <rect x="3.4" y="6.4" width="13.2" height="11.2" rx="2" />
      <path d="M7.4 3.4h11.2a2 2 0 0 1 2 2v9.2" />
      <path d="m6.4 15 3.4-3.6 2.6 2.6 1.8-1.8 2 2.2" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.4" />
      <path d="m15.8 15.8 3.6 3.6" />
    </>
  ),
  locate: (
    <>
      <circle cx="12" cy="12" r="6.4" />
      <path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6" />
      <circle cx="12" cy="12" r="2.2" />
    </>
  ),
  circle: <circle cx="12" cy="12" r="8.4" />,
  "check-circle": (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="m8.2 12.4 2.6 2.6 5-5.4" />
    </>
  ),
  camera: (
    <>
      <path d="M4.4 8.6h2.9l1.3-2.1h6.8l1.3 2.1h2.9A1.6 1.6 0 0 1 21.2 10v7.4a1.6 1.6 0 0 1-1.6 1.6H4.4a1.6 1.6 0 0 1-1.6-1.6V10a1.6 1.6 0 0 1 1.6-1.4Z" />
      <circle cx="12" cy="13.4" r="3.2" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16.4V5.6m-4 4 4-4 4 4" />
      <path d="M4.6 15.4v2.6a1.6 1.6 0 0 0 1.6 1.6h11.6a1.6 1.6 0 0 0 1.6-1.6v-2.6" />
    </>
  ),
  "arrow-left": <path d="M19.5 12h-14m5.5-6-6 6 6 6" />,
  eye: (
    <>
      <path d="M2.6 12S6 6.2 12 6.2 21.4 12 21.4 12 18 17.8 12 17.8 2.6 12 2.6 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  edit: (
    <>
      <path d="M4.5 19.5h4l10-10a2.1 2.1 0 0 0-3-3l-10 10v3Z" />
      <path d="m14.5 7.5 2 2" />
    </>
  ),
  trash: (
    <>
      <path d="M4.8 7.2h14.4M9.6 7.2V5.4h4.8v1.8M6.6 7.2l.9 11.2a1.8 1.8 0 0 0 1.8 1.6h5.4a1.8 1.8 0 0 0 1.8-1.6l.9-11.2" />
      <path d="M10.4 10.8v5.4M13.6 10.8v5.4" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M3.6 12h16.8" />
      <path d="M12 3.6c2.2 2.3 3.4 5.3 3.4 8.4s-1.2 6.1-3.4 8.4c-2.2-2.3-3.4-5.3-3.4-8.4S9.8 5.9 12 3.6Z" />
    </>
  ),
  smartphone: (
    <>
      <rect x="7" y="2.8" width="10" height="18.4" rx="2.2" />
      <path d="M10.8 5.6h2.4" />
      <path d="M11.2 18.4h1.6" />
    </>
  ),
  "eye-off": (
    <>
      <path d="M4 4.4 20 20" />
      <path d="M9.6 9.7a3.2 3.2 0 0 0 4.4 4.4" />
      <path d="M6.3 7.1C4.4 8.5 3.1 10.2 2.6 12c1.5 3.6 5.2 6.2 9.4 6.2 1.7 0 3.3-.5 4.7-1.3M17.6 15.6c1.4-1 2.5-2.2 3-3.6-1.5-3.6-5.2-6.2-9.4-6.2-.7 0-1.5.1-2.2.3" />
    </>
  ),
  sparkle: (
    <>
      <path d="M12 4.5 13.5 9l4.5 1.5L13.5 12 12 16.5 10.5 12 6 10.5 10.5 9 12 4.5Z" />
      <path d="M18 16.2 18.7 18l1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z" />
    </>
  ),
};

export function Icon({
  name,
  className = "h-5 w-5",
  strokeWidth = 1.8,
  ...rest
}: { name: IconName; className?: string; strokeWidth?: number } & Omit<
  SVGProps<SVGSVGElement>,
  "name" | "strokeWidth"
>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      {...rest}
    >
      <g
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {paths[name]}
      </g>
    </svg>
  );
}
