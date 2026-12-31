import Link from "next/link";
import { Icon, type IconName } from "@/components/icons/Icon";

type Faq = { q: string; a: React.ReactNode };

const FAQS: Faq[] = [
  {
    q: "How does Find My Car actually work?",
    a: (
      <>
        When you save a spot, PARKY stores the car park name, your floor, zone
        and bay, the exact coordinates and — if you took one — a photo of the
        bay. Open that session later and the map drops you back on the pin, with
        a compass pointing at your car once you allow location access.
      </>
    ),
  },
  {
    q: "Why do some car parks show no bays or fees?",
    a: (
      <>
        Because PARKY only prints numbers it actually has. Every car park in the
        catalogue has a real address, coordinates and operator features
        (covered, EV charging, free or paid), and the tariffs we show come from
        the operator&rsquo;s own rate table. Where a car park publishes no rate,
        the card says &ldquo;Paid · rate not listed&rdquo; instead of inventing
        a figure.
      </>
    ),
  },
  {
    q: "Is “3 parked now” a live availability feed?",
    a: (
      <>
        No. That count is PARKY drivers with an open session at that car park
        right now — nothing else. Malaysia has no free public feed for per-bay
        availability, so we don&rsquo;t pretend to have one. The badge simply
        goes quiet when nobody is parked.
      </>
    ),
  },
  {
    q: "Why does the app ask for my location?",
    a: (
      <>
        Three reasons: to sort nearby car parks by walking distance, to drop the
        pin when you save a spot, and to point the compass at your car. The
        browser holds your position; PARKY only stores coordinates when you
        actually save a parking session or a place.
      </>
    ),
  },
  {
    q: "Who can see my parking spots and photos?",
    a: (
      <>
        Only you. Every table has row-level security keyed to your account, and
        bay photos land in a folder named after your user id. There is no
        sharing feature, no public profile, and nothing is shown to other
        drivers.
      </>
    ),
  },
  {
    q: "Can I delete my account?",
    a: (
      <>
        Not with one button yet — deleting the login itself needs a server-side
        admin key that the public app doesn&rsquo;t hold. What you can do today
        is export everything, clear parking history, and remove saved places and
        favourites. For full account deletion, open an issue on the project
        repository and it can be done from the database side.
      </>
    ),
  },
];

const SHORTCUTS: {
  href: string;
  label: string;
  icon: IconName;
  note: string;
}[] = [
  {
    href: "/nearby",
    label: "Nearby car parks",
    icon: "pin",
    note: "Ranked by walking distance",
  },
  {
    href: "/garage",
    label: "My Garage",
    icon: "car",
    note: "Vehicles and plates",
  },
  {
    href: "/history",
    label: "My Parking",
    icon: "history",
    note: "Every saved spot",
  },
  {
    href: "/account/settings",
    label: "Account Settings",
    icon: "settings",
    note: "Profile, email, password",
  },
  {
    href: "/account/privacy",
    label: "Privacy & Security",
    icon: "shield",
    note: "What's stored, export",
  },
  {
    href: "/account/saved",
    label: "Saved Locations",
    icon: "bookmark",
    note: "Places you reuse",
  },
];

export function HelpView() {
  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex items-start gap-gutter-sm">
        <Link
          href="/account"
          aria-label="Back to profile"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink shadow-card transition-colors duration-[120ms] hover:bg-pale lg:hidden"
        >
          <Icon name="arrow-left" className="h-5 w-5" />
        </Link>
        <div className="min-w-0">
          <h1 className="font-display text-headline-lg-mobile text-ink lg:text-headline-lg">
            Help &amp; Support
          </h1>
          <p className="font-sans text-body-md text-ink-variant lg:text-body-lg">
            Straight answers about how PARKY works, and what it doesn&rsquo;t do
            yet.
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-gutter-lg lg:grid lg:grid-cols-12 lg:items-start">
        <section
          aria-label="Frequently asked questions"
          className="flex flex-col gap-gutter-sm lg:col-span-7"
        >
          {FAQS.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-xl bg-surface p-gutter-md shadow-card"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-gutter-sm font-sans text-title-md text-ink">
                {faq.q}
                <Icon
                  name="chevron-right"
                  className="h-5 w-5 shrink-0 rotate-90 text-ink-secondary transition-transform duration-[160ms] group-open:-rotate-90"
                  strokeWidth={2}
                />
              </summary>
              <p className="mt-2 font-sans text-body-md text-ink-variant">
                {faq.a}
              </p>
            </details>
          ))}
        </section>

        <div className="flex flex-col gap-gutter-lg lg:col-span-5">
          <section
            aria-label="Shortcuts"
            className="rounded-xl bg-surface p-gutter-md shadow-card"
          >
            <h2 className="mb-2 font-sans text-label-lg text-ink-variant">
              Jump to
            </h2>
            <ul className="flex flex-col gap-1">
              {SHORTCUTS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex min-h-11 items-center gap-gutter-sm rounded-lg px-2 py-2 transition-colors duration-[120ms] hover:bg-canvas"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-pale text-berry">
                      <Icon
                        name={item.icon}
                        className="h-4 w-4"
                        strokeWidth={2}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-sans text-body-md font-semibold text-ink">
                        {item.label}
                      </span>
                      <span className="block truncate font-sans text-label-sm text-ink-secondary">
                        {item.note}
                      </span>
                    </span>
                    <Icon
                      name="chevron-right"
                      className="h-4 w-4 shrink-0 text-ink-secondary"
                      strokeWidth={2}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-label="Report a problem"
            className="flex flex-col gap-gutter-sm rounded-xl bg-pale p-gutter-lg"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-surface text-berry">
              <Icon name="help" className="h-5 w-5" />
            </span>
            <h2 className="font-display text-headline-md text-ink">
              Found a bug? Want a feature?
            </h2>
            <p className="font-sans text-body-md text-ink-variant">
              PARKY is built in the open — issues on the project repository go
              straight to the person who writes the code.
            </p>
            <a
              href="https://github.com/tanikatyrol/Parky/issues"
              target="_blank"
              rel="noreferrer"
              className="btn-primary mt-1 min-h-11 w-full px-gutter-lg"
            >
              Open the issue tracker
              <Icon name="arrow-right" className="h-4 w-4" strokeWidth={2} />
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}
