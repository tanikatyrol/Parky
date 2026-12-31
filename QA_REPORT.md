# PARKY — QA & polish pass

Date: 2026-12-29 · Branch `arena/98697116-parky`

Scope: all eleven uploaded page specs at both breakpoints, plus the shared shell, auth screens and states that aren't in the specs (404, error).

## How this was verified

| Check | Method | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | clean |
| Production build | `npm run build` | 21 routes, no warnings |
| Route matrix | `curl` status per route | 5 public `200`, 11 protected `307` with `?next=`, unknown `404` |
| Dead CSS classes | every `className` token (404) matched against production CSS | 0 unmatched |
| Accessible names | parsed rendered HTML for unnamed `<button>`/`<a>`, `<img>` without `alt`, inputs without labels | 0 findings |
| Duplicate ids | parsed rendered HTML on all public routes + a composite render of every signed-in view | 0 findings |
| Colour contrast | relative-luminance calc over every token pair used for text | all ≥ 4.5:1 after fixes |
| Links | every `href` compared with the route table | all resolve except the vehicle-edit stub |
| Screen render | one-off fixture rendering all 15 views with sample data | no runtime errors, no `undefined`/`NaN` in output |

The sandbox cannot reach Supabase (egress blocked), so verification is build + server-render + static analysis. No live signed-in click-through.

## Defects found and fixed

1. **Sign in / Sign up rendered twice.** The auth panel existed once for mobile and once for desktop, so the page shipped two `<form>`s and two of every field id. On desktop, `<label for="signin-email">` resolved to the *hidden* mobile input, breaking label association and screen-reader announcements. `AuthScreen` now mounts a single `AuthPanel` inside responsive layout; verified as one form, one `#signin-email`, no duplicate ids.
2. **No `<main>` landmark on the auth screens** after the restructure — added, labelled "Sign in or create account".
3. **Dead utility class** `rounded-DEFAULT` on the auth notice (not a real Tailwind class) — removed.
4. **Contrast failures**
   - `ink-secondary` (#85818A) on canvas = **3.48:1** used as *text* in the auth footer, password hint and the "Soon" pill → `ink-variant` (8.52:1).
   - `success` (#36B87A) on white = **2.31:1** for the "Saved" confirmation and the car-found check icon → new `success-strong` token (#1B7A4E, 5.33:1).
   - Input placeholders were `ink-secondary` → `ink-variant`.
5. **Touch targets under 44px**
   - Onboarding mobile step dots were 10px-tall buttons → 44×44 hit area, same visual dot.
   - Save-flow photo remove button and the edit-profile close button were 36px → 40px.
6. **Dead control** — the home header bell was a `<button>` with no handler. It now links to `/account` (notification settings) and the unread dot is marked decorative instead of being a fake live region.
7. **ARIA correctness**
   - Nearby filter chips were announced as tabs with no panel → `role="group"` + `aria-pressed`.
   - Save-flow step tabs now have `aria-controls` and a real `role="tabpanel"` with `aria-labelledby`.
   - Onboarding step selector got `aria-controls` and tabpanel ids.
8. **Duplicate data fetch on Home** — it re-implemented the auth + profile lookup; now uses `requireSession` like every other screen (one less query per load).
9. **Metadata** — descriptions added to the 7 pages that lacked them; `robots: { index: false }` on all signed-in screens (onboarding stays indexable).
10. **Missing states** — added a branded `app/not-found.tsx` and `app/error.tsx`; previously a wrong URL or a runtime error showed Next's unstyled defaults.
11. **Page weight** — the three mascot illustrations were 1536² PNGs at ~3 MB each while never displaying above 176px. Re-encoded at 512² with stripping: **8.5 MB → 848 KB**.
12. **The Edit Vehicle screen was a "Coming soon" stub** while five edit entry points led to it. Built it from the Add Vehicle form in edit mode (prefilled fields, existing or replacement photo, `updateVehicle` server action, cancel returns to the vehicle) and deleted the now-unused `ComingSoon` component.

## Verified clean (no change needed)

- No `href="#"`, no mock loop-back links, no `console.log`, no TODO/FIXME.
- Every list screen has a real empty state: garage (no vehicles), history (no sessions), home active session, recent activity, nearby (no filter match), save flow (no vehicles).
- Focus ring (`:focus-visible`, 2px berry) and `prefers-reduced-motion` are handled globally in `app/globals.css`.
- Mobile bottom nav clearance: shell reserves 112px, nav is 72px + 24px FAB overhang.
- Dates and durations go through `lib/format.ts` in `Asia/Kuala_Lumpur` with `en-US` (avoids the "22 Dec" bug found earlier).
- Heading tokens are consistent: `headline-lg-mobile` → `headline-lg` on every screen except the onboarding hero, which uses the display scale.

## Open items (not fixed — need a decision or a spec)

1. **Four Profile rows are still marked "Soon"** — Saved Locations, Favourites, Privacy & Security, Help & Support. (Account Settings is now built at `/account/settings`.)
2. **Nearby parking availability is curated demo data** (`lib/data/nearby.ts`), not a live feed; the map is the spec's stylised grid, not a tile service.
3. **Google / Apple sign-in is not connected** — Supabase providers aren't configured; the buttons explain that instead of pretending.
4. **`NEXT_PUBLIC_SITE_URL` must be set for production.** It drives `metadataBase` (share images) and the auth email redirect URLs; it currently defaults to `http://localhost:3000`.
5. **Two `<main>`/`<h1>` per page is expected** on screens with separate mobile and desktop layouts — only one is ever displayed, and `display:none` removes the other from the accessibility tree and tab order.
