import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { FavouriteHeartButton } from "@/components/favourites/FavouriteHeartButton";
import type { NearbyLot } from "@/lib/data/nearby";

function LotCard({ lot, favourite }: { lot: NearbyLot; favourite: boolean }) {
  return (
    <li className="flex items-start gap-gutter-sm rounded-xl bg-surface p-gutter-md shadow-card">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-pale text-berry">
        <Icon name="pin" className="h-5 w-5" />
      </span>

      <div className="min-w-0 flex-1">
        <h3 className="truncate font-sans text-title-md text-ink">
          {lot.name}
        </h3>
        {lot.address ? (
          <p className="truncate font-sans text-body-md text-ink-variant">
            {lot.address}
          </p>
        ) : null}
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          {lot.tags.map((tag) => (
            <span
              key={tag}
              className={`rounded-full px-2 py-0.5 font-sans text-label-sm ${
                tag === "free"
                  ? "bg-success/15 text-success-strong"
                  : "bg-canvas text-ink-variant"
              }`}
            >
              {tag === "ev" ? "EV" : tag === "free" ? "Free" : "Covered"}
            </span>
          ))}
          {(lot.parkedNow ?? 0) > 0 ? (
            <span className="rounded-full bg-success/10 px-2 py-0.5 font-sans text-label-sm tabular-nums text-success-strong">
              {lot.parkedNow} parked now
            </span>
          ) : null}
        </div>
        <Link
          href={`/parking/save?place=${encodeURIComponent(lot.name)}`}
          className="mt-2 inline-flex items-center gap-1 font-sans text-label-sm text-berry hover:underline"
        >
          Save a spot here
          <Icon name="arrow-right" className="h-3.5 w-3.5" strokeWidth={2} />
        </Link>
      </div>

      <FavouriteHeartButton
        locationId={lot.id}
        name={lot.name}
        initial={favourite}
      />
    </li>
  );
}

export function FavouritesView({
  lots,
  favouriteIds,
}: {
  lots: NearbyLot[];
  favouriteIds: string[];
}) {
  const favourites = new Set(favouriteIds);
  const starred = lots.filter((lot) => favourites.has(lot.id));
  const rest = lots.filter((lot) => !favourites.has(lot.id));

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
            Favourites
          </h1>
          <p className="font-sans text-body-md text-ink-variant lg:text-body-lg">
            Star the car parks you use most. They stay at the top of your list.
          </p>
        </div>
      </header>

      <section
        aria-label="Your favourites"
        className="flex flex-col gap-gutter-sm"
      >
        <h2 className="font-sans text-label-lg text-ink-variant">
          {starred.length > 0
            ? `Your favourites · ${starred.length}`
            : "Your favourites"}
        </h2>

        {starred.length === 0 ? (
          <div className="flex flex-col items-center gap-gutter-sm rounded-xl bg-surface p-gutter-xl text-center shadow-card">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-pale text-berry">
              <Icon name="heart" className="h-6 w-6" />
            </span>
            <h3 className="font-display text-headline-md text-ink">
              No favourites yet
            </h3>
            <p className="max-w-sm font-sans text-body-md text-ink-variant">
              Tap the heart on any car park below. PARKY keeps them handy for
              your next trip.
            </p>
          </div>
        ) : (
          <ul className="grid gap-gutter-sm lg:grid-cols-2">
            {starred.map((lot) => (
              <LotCard key={lot.id} lot={lot} favourite />
            ))}
          </ul>
        )}
      </section>

      <section
        aria-label="All car parks"
        className="flex flex-col gap-gutter-sm"
      >
        <h2 className="font-sans text-label-lg text-ink-variant">
          All car parks in PARKY · {lots.length}
        </h2>
        <ul className="grid gap-gutter-sm lg:grid-cols-2">
          {rest.map((lot) => (
            <LotCard key={lot.id} lot={lot} favourite={false} />
          ))}
        </ul>
      </section>
    </div>
  );
}
