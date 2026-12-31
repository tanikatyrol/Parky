/* PARKY service worker — keeps the spot you saved reachable underground. */

const VERSION = "parky-v1";
const SHELL = `${VERSION}-shell`;
const PAGES = `${VERSION}-pages`;
const MEDIA = `${VERSION}-media`;

const PRECACHE = [
  "/offline",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL);
      // One bad URL must not sink the whole install.
      await Promise.all(
        PRECACHE.map((url) => cache.add(url).catch(() => undefined)),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([SHELL, PAGES, MEDIA]);
      const names = await caches.keys();
      await Promise.all(
        names.map((name) => (keep.has(name) ? null : caches.delete(name))),
      );
      await self.clients.claim();
    })(),
  );
});

function isStorageImage(url) {
  return (
    url.hostname.endsWith(".supabase.co") &&
    url.pathname.startsWith("/storage/v1/object/public/")
  );
}

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/mascot-") ||
    url.pathname.startsWith("/parky-") ||
    url.pathname === "/og-image.png"
  );
}

/** Network first, so a live server always wins; cache is the safety net. */
async function networkFirst(request, cacheName, fallback, looseSearch) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      cache.put(request, response.clone()).catch(() => undefined);
    }
    return response;
  } catch {
    const cached = await cache.match(request, { ignoreSearch: false });
    if (cached) return cached;
    // A different query string (filters, tabs) may still match the page.
    // Never for router data though: HTML and RSC payloads are not
    // interchangeable, and swapping them breaks navigation.
    const loose = looseSearch
      ? await cache.match(request, { ignoreSearch: true })
      : undefined;
    if (loose) return loose;
    if (fallback) {
      const offline = await caches.match(fallback);
      if (offline) return offline;
    }
    throw new Error("offline");
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && (response.ok || response.type === "opaque")) {
    cache.put(request, response.clone()).catch(() => undefined);
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Never touch auth, actions or anything that carries private credentials.
  if (url.pathname.startsWith("/auth/")) return;

  if (request.mode === "navigate") {
    event.respondWith(
      networkFirst(request, PAGES, "/offline", true).catch(
        () =>
          new Response(
            '<!doctype html><meta charset=utf-8><title>Offline</title><body style="font-family:system-ui;padding:2rem"><h1>You are offline</h1><p>Reopen PARKY from your home screen once you have signal.</p></body>',
            {
              status: 200,
              headers: { "Content-Type": "text/html; charset=utf-8" },
            },
          ),
      ),
    );
    return;
  }

  if (isStorageImage(url)) {
    event.respondWith(cacheFirst(request, MEDIA).catch(() => fetch(request)));
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (isStaticAsset(url)) {
    event.respondWith(cacheFirst(request, SHELL).catch(() => fetch(request)));
    return;
  }

  // The router's own data requests: same network-first treatment as pages, so
  // moving between screens still works with no signal.
  if (request.headers.get("RSC") === "1" || url.searchParams.has("_rsc")) {
    event.respondWith(
      networkFirst(request, PAGES, null, false).catch(() => fetch(request)),
    );
  }
});
