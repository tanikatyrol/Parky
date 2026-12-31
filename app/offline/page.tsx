import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Offline",
  description: "PARKY works without a signal — your saved spot stays here.",
  robots: { index: false, follow: false },
};

/** Inline so it runs from the cached HTML even if no other chunk has loaded. */
const HYDRATE_SPOT = `
(function () {
  try {
    var raw = localStorage.getItem("parky:last-spot");
    if (!raw) return;
    var s = JSON.parse(raw);
    var bits = [
      s.floor ? "Level " + s.floor : null,
      s.zone ? s.zone + " Zone" : null,
      s.bay ? "Bay " + s.bay : null,
    ].filter(Boolean).join(" \\u2022 ");
    document.getElementById("offline-place").textContent = s.place || "Your saved spot";
    document.getElementById("offline-bits").textContent = bits || "No bay details saved";
    document.getElementById("offline-when").textContent = s.savedAt
      ? "Saved " + new Date(s.savedAt).toLocaleString()
      : "";
    if (s.photo) {
      var img = document.getElementById("offline-photo");
      img.src = s.photo;
      img.style.display = "block";
    }
    document.getElementById("offline-card").style.display = "flex";
  } catch (error) {
    /* Corrupt cache — the page still reads fine without it. */
  }
})();
`;

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-gutter-lg bg-canvas p-page-margin">
      <div className="flex w-full max-w-md flex-col items-center gap-gutter-md text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/mascot-helpful.png"
          alt=""
          width={1024}
          height={1024}
          className="h-24 w-24 rounded-xl bg-surface object-cover shadow-card"
        />

        <div className="flex flex-col gap-1">
          <h1 className="font-display text-headline-lg-mobile text-ink">
            No signal down here
          </h1>
          <p className="font-sans text-body-md text-ink-variant">
            That&rsquo;s normal in a basement. PARKY keeps your last spot on
            this phone — here it is.
          </p>
        </div>

        <section
          id="offline-card"
          style={{ display: "none" }}
          className="w-full flex-col gap-gutter-sm rounded-xl bg-surface p-gutter-md text-left shadow-card"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            id="offline-photo"
            alt="Your saved bay"
            style={{ display: "none" }}
            className="h-40 w-full rounded-lg bg-pale object-cover"
          />
          <div className="flex flex-col gap-0.5">
            <span
              id="offline-place"
              className="font-display text-headline-md text-ink"
            />
            <span
              id="offline-bits"
              className="font-mono text-mono-md uppercase text-berry"
            />
            <span
              id="offline-when"
              className="font-sans text-label-sm text-ink-secondary"
            />
          </div>
        </section>

        <p className="font-sans text-label-sm text-ink-secondary">
          Distances and the live map need a connection; your spot, photo and
          notes never do.
        </p>

        <a
          href="/home"
          className="inline-flex min-h-12 items-center justify-center rounded-lg bg-berry px-gutter-lg py-3 font-sans text-label-lg text-white shadow-card hover:opacity-95"
        >
          Try again
        </a>
      </div>

      <script dangerouslySetInnerHTML={{ __html: HYDRATE_SPOT }} />
    </main>
  );
}
