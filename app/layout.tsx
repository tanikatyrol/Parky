import type { Metadata, Viewport } from "next";
// Latin subsets only: the display face is only ever 600/700, so the 400 and
// 500 Poppins files are not worth shipping. This keeps seven font files in the
// build instead of sixty-three.
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-700.css";
import "@fontsource/plus-jakarta-sans/latin-400.css";
import "@fontsource/plus-jakarta-sans/latin-500.css";
import "@fontsource/plus-jakarta-sans/latin-600.css";
import "@fontsource/plus-jakarta-sans/latin-700.css";
import "@fontsource/spline-sans-mono/latin-600.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "PARKY — Your little parking buddy",
    template: "%s · PARKY",
  },
  description:
    "PARKY remembers where you parked. Save your parking spot, keep track of your vehicles in My Garage, and find your car again in seconds.",
  applicationName: "PARKY",
  openGraph: {
    title: "PARKY — Your little parking buddy",
    description:
      "Save your parking spot, keep track of your vehicles in My Garage, and find your car again in seconds.",
    type: "website",
    images: [
      { url: "/og-image.png", width: 1200, height: 630, alt: "PARKY logo" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PARKY — Your little parking buddy",
    description:
      "Save your parking spot, keep track of your vehicles in My Garage, and find your car again in seconds.",
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#FFF1F6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
