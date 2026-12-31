import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// z=14 around KL: x=12896, y=8189 (Web Mercator).
const PROVIDERS: { id: string; url: string; note: string }[] = [
  {
    id: "esri-light-gray",
    note: "Esri Canvas/World_Light_Gray_Base",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/14/8189/12896",
  },
  {
    id: "esri-light-gray-ref",
    note: "Esri Canvas/World_Light_Gray_Reference (labels)",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/14/8189/12896",
  },
  {
    id: "esri-street",
    note: "Esri World_Street_Map",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/14/8189/12896",
  },
  {
    id: "osm-org",
    note: "tile.openstreetmap.org",
    url: "https://tile.openstreetmap.org/14/12896/8189.png",
  },
  {
    id: "osm-de",
    note: "tile.openstreetmap.de",
    url: "https://tile.openstreetmap.de/14/12896/8189.png",
  },
  {
    id: "osm-hot",
    note: "tile.openstreetmap.fr/hot",
    url: "https://a.tile.openstreetmap.fr/hot/14/12896/8189.png",
  },
];

export async function GET() {
  const results = await Promise.all(
    PROVIDERS.map(async (provider) => {
      const started = Date.now();
      try {
        const response = await fetch(provider.url, {
          headers: {
            "user-agent":
              "Parky/1.0 (tile availability probe; contact tanikatyrol@gmail.com)",
            accept: "image/png,image/*;q=0.8",
            referer: "https://getparky.vercel.app/",
          },
          signal: AbortSignal.timeout(12_000),
        });
        const bytes = new Uint8Array(await response.arrayBuffer());
        return {
          id: provider.id,
          note: provider.note,
          status: response.status,
          ms: Date.now() - started,
          bytes: bytes.byteLength,
          type: response.headers.get("content-type"),
          // PNG magic: watermarked/key-required tiles are still 200s, so report
          // the signature and let the summary flag suspicious small payloads.
          png: bytes[0] === 0x89 && bytes[1] === 0x50,
        };
      } catch (error) {
        return {
          id: provider.id,
          note: provider.note,
          status: 0,
          ms: Date.now() - started,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }),
  );

  return NextResponse.json({ results });
}
