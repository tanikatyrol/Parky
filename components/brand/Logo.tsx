export function ParkyMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Soft car silhouette with a pin roof — the PARKY mark */}
      <path
        d="M6.2 13.1 7.6 9.4A2.4 2.4 0 0 1 9.86 7.8h4.28a2.4 2.4 0 0 1 2.26 1.6l1.4 3.7"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M4.6 13.1h14.8a1.6 1.6 0 0 1 1.6 1.6v2.6a1.6 1.6 0 0 1-1.6 1.6h-.9"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M3 13.1h1.6M3 15.7v1.6a1.6 1.6 0 0 0 1.6 1.6h.9"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="7.6" cy="18.9" r="1.7" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="16.4" cy="18.9" r="1.7" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M12 2.4a2.9 2.9 0 0 1 2.9 2.9c0 1.9-2.9 4.4-2.9 4.4S9.1 7.2 9.1 5.3A2.9 2.9 0 0 1 12 2.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Logo({
  size = "md",
  showTagline = true,
  href = "/",
}: {
  size?: "sm" | "md";
  showTagline?: boolean;
  href?: string;
}) {
  const tile = size === "sm" ? "h-9 w-9 rounded-[12px]" : "h-10 w-10 rounded-[16px]";
  const mark = size === "sm" ? "h-5 w-5" : "h-[22px] w-[22px]";
  const word = size === "sm" ? "text-[16px]" : "text-[18px]";

  return (
    <a
      href={href}
      className="group flex items-center gap-2.5 rounded-md"
      aria-label="PARKY home"
    >
      <span
        className={`flex ${tile} shrink-0 items-center justify-center bg-berry text-white shadow-card`}
      >
        <ParkyMark className={mark} />
      </span>
      <span className="flex flex-col justify-center">
        <span
          className={`font-display ${word} font-semibold leading-6 tracking-[-0.1px] text-ink`}
        >
          PARKY
        </span>
        {showTagline ? (
          <span className="font-sans text-label-sm font-semibold leading-4 tracking-[0.2px] text-ink-variant">
            Your little parking buddy
          </span>
        ) : null}
      </span>
    </a>
  );
}
