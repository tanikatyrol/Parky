import { Icon, type IconName } from "@/components/icons/Icon";

export const fieldClass =
  "w-full min-h-12 rounded-md border border-line bg-surface px-gutter-md py-3 font-sans text-body-md text-ink placeholder:text-ink-secondary/80 focus:border-berry focus:outline-none";

export const labelClass = "font-sans text-label-lg text-ink";

/** Small inline status line under a form: success or failure, never both. */
export function Notice({
  kind,
  children,
}: {
  kind: "ok" | "error";
  children: React.ReactNode;
}) {
  const ok = kind === "ok";
  return (
    <p
      role={ok ? "status" : "alert"}
      className={`parky-swap flex items-start gap-2 rounded-md px-3 py-2 font-sans text-body-md ${
        ok
          ? "bg-success/10 text-success-strong"
          : "border border-error/30 bg-canvas text-error"
      }`}
    >
      <Icon
        name={ok ? "check-circle" : "shield"}
        className="mt-0.5 h-4 w-4 shrink-0"
        strokeWidth={2}
      />
      <span>{children}</span>
    </p>
  );
}

/** Section shell: icon chip, heading, one-line explainer, then the content. */
export function SettingsSection({
  icon,
  title,
  description,
  children,
  tone = "default",
}: {
  icon: IconName;
  title: string;
  description: string;
  children: React.ReactNode;
  tone?: "default" | "danger";
}) {
  return (
    <section
      aria-label={title}
      className="flex flex-col gap-gutter-md rounded-xl bg-surface p-gutter-md shadow-card lg:p-gutter-lg"
    >
      <header className="flex items-start gap-gutter-sm">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${
            tone === "danger" ? "bg-error/10 text-error" : "bg-pale text-berry"
          }`}
        >
          <Icon name={icon} className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h2 className="font-sans text-title-md text-ink">{title}</h2>
          <p className="font-sans text-body-md text-ink-variant">
            {description}
          </p>
        </div>
      </header>
      {children}
    </section>
  );
}

/** Label + input + helper/error text, so every field lines up the same way. */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-gutter-xs">
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
      </label>
      {children}
      {error ? (
        <span className="font-sans text-label-sm text-error">{error}</span>
      ) : hint ? (
        <span className="font-sans text-label-sm text-ink-secondary">
          {hint}
        </span>
      ) : null}
    </div>
  );
}
