/**
 * Shown while a route's data is on the way in. Deliberately shape-agnostic:
 * a soft header bar and two cards read fine on every screen in the app.
 */
export default function Loading() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="flex flex-col gap-gutter-lg px-page-margin py-gutter-lg lg:px-8 lg:py-8"
    >
      <span className="sr-only">Loading</span>
      <div className="flex items-center gap-gutter-sm">
        <span className="h-9 w-9 animate-pulse rounded-full bg-pale" />
        <span className="h-4 w-32 animate-pulse rounded-full bg-pale" />
      </div>
      <div className="h-9 w-2/3 max-w-xs animate-pulse rounded-lg bg-pale" />
      <div className="grid gap-gutter-md lg:grid-cols-2">
        <div className="h-32 animate-pulse rounded-xl bg-pale/70" />
        <div className="h-32 animate-pulse rounded-xl bg-pale/70" />
      </div>
      <div className="h-24 animate-pulse rounded-xl bg-pale/50" />
    </div>
  );
}
