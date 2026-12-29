/**
 * PARKY brand lockup. The mark is the supplied site logo artwork (pink map pin
 * with a white car), stored as a transparent PNG in /public.
 */
export function ParkyMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/parky-mark.png"
      alt=""
      width={384}
      height={464}
      aria-hidden="true"
      style={{ width: "auto" }}
      className={`shrink-0 object-contain ${className}`}
    />
  );
}

export function Logo({
  size = "md",
  showTagline = true,
  href = "/",
}: {
  size?: "sm" | "md";
  showTagline?: boolean;
  href?: string | null;
}) {
  const mark = size === "sm" ? "h-7" : "h-9";
  const word = size === "sm" ? "text-[16px]" : "text-[18px]";

  const content = (
    <>
      <ParkyMark className={mark} />
      <span className="flex flex-col justify-center">
        <span
          className={`font-display ${word} font-bold leading-6 tracking-[-0.2px] text-berry`}
        >
          PARKY
        </span>
        {showTagline ? (
          <span className="font-sans text-label-sm font-semibold leading-4 tracking-[0.2px] text-ink-variant">
            Your little parking buddy
          </span>
        ) : null}
      </span>
    </>
  );

  const classes = "group flex items-center gap-2.5 rounded-md";

  if (!href) {
    return (
      <span className={classes} aria-label="PARKY">
        {content}
      </span>
    );
  }

  return (
    <a href={href} className={classes} aria-label="PARKY home">
      {content}
    </a>
  );
}
