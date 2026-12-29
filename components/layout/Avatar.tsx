import { initialsOf } from "@/lib/format";

export function Avatar({
  src,
  name,
  email,
  className = "h-12 w-12",
  textClassName = "text-[15px]",
}: {
  src?: string | null;
  name?: string | null;
  email?: string | null;
  className?: string;
  textClassName?: string;
}) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name ? `${name} profile photo` : "Profile photo"}
        className={`${className} shrink-0 rounded-full bg-surface object-cover shadow-card`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${className} flex shrink-0 items-center justify-center rounded-full bg-pale font-display font-semibold text-berry shadow-card ${textClassName}`}
    >
      {initialsOf(name, email)}
    </span>
  );
}
