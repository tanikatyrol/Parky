import type { MetadataRoute } from "next";

/**
 * Makes PARKY installable, so the spot you saved is one tap away on the home
 * screen — and reachable when the car park has no signal at all.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PARKY — Your little parking buddy",
    short_name: "PARKY",
    description:
      "Save your parking spot, keep your vehicles in one place, and find your car again in seconds.",
    start_url: "/home",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FFF1F6",
    theme_color: "#FFF1F6",
    categories: ["navigation", "utilities", "travel"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Save My Parking",
        short_name: "Save Spot",
        url: "/parking/save",
        description: "Photograph the bay and save it in seconds.",
      },
      {
        name: "Find My Car",
        short_name: "Find Car",
        url: "/parking/active",
        description: "Jump straight to your active spot.",
      },
    ],
  };
}
