import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { AddPlaceForm } from "@/components/places/AddPlaceForm";
import { DeletePlaceButton } from "@/components/places/DeletePlaceButton";
import { SettingsSection } from "@/components/settings/ui";

export type SavedPlace = {
  id: string;
  label: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
};

const savedFmt = new Intl.DateTimeFormat("en-MY", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kuala_Lumpur",
});

export function SavedPlacesView({ places }: { places: SavedPlace[] }) {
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
            Saved Locations
          </h1>
          <p className="font-sans text-body-md text-ink-variant lg:text-body-lg">
            Places you park often, so you never retype them.
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-gutter-lg lg:grid lg:grid-cols-12 lg:items-start">
        <div className="flex flex-col gap-gutter-md lg:order-2 lg:col-span-7">
          {places.length === 0 ? (
            <section className="flex flex-col items-center gap-gutter-sm rounded-xl bg-surface p-gutter-xl text-center shadow-card">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-pale text-berry">
                <Icon name="bookmark" className="h-6 w-6" />
              </span>
              <h2 className="font-display text-headline-md text-ink">
                Nothing saved yet
              </h2>
              <p className="max-w-sm font-sans text-body-md text-ink-variant">
                Add the car parks, offices or friend&rsquo;s blocks you visit
                often — they become one tap to reuse when you save a spot.
              </p>
              <Link
                href="/nearby"
                className="btn-secondary mt-1 min-h-10 px-gutter-md"
              >
                Browse nearby car parks
                <Icon name="arrow-right" className="h-4 w-4" strokeWidth={2} />
              </Link>
            </section>
          ) : (
            <ul className="flex flex-col gap-gutter-sm">
              {places.map((place) => (
                <li
                  key={place.id}
                  className="flex items-start gap-gutter-sm rounded-xl bg-surface p-gutter-md shadow-card"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-pale text-berry">
                    <Icon name="bookmark" className="h-5 w-5" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-sans text-title-md text-ink">
                      {place.label}
                    </h2>
                    {place.address ? (
                      <p className="truncate font-sans text-body-md text-ink-variant">
                        {place.address}
                      </p>
                    ) : null}
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 font-sans text-label-sm text-ink-secondary">
                      <span>
                        Saved {savedFmt.format(new Date(place.created_at))}
                      </span>
                      {place.latitude !== null && place.longitude !== null ? (
                        <span className="font-mono tabular-nums">
                          {place.latitude.toFixed(4)},{" "}
                          {place.longitude.toFixed(4)}
                        </span>
                      ) : (
                        <span>No pin</span>
                      )}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <Link
                      href={`/parking/save?place=${encodeURIComponent(place.label)}`}
                      className="inline-flex min-h-9 items-center gap-1 rounded-full bg-pale px-3 font-sans text-label-sm text-berry transition-colors duration-[120ms] hover:bg-pale-high"
                    >
                      <Icon
                        name="add-location"
                        className="h-4 w-4"
                        strokeWidth={2}
                      />
                      Park here
                    </Link>
                    <DeletePlaceButton id={place.id} label={place.label} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:order-1 lg:col-span-5">
          <SettingsSection
            icon="plus"
            title="Add a place"
            description="Name it, add an address, and optionally drop a pin."
          >
            <AddPlaceForm />
          </SettingsSection>
        </div>
      </div>
    </div>
  );
}
