import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Newsreader, Homemade_Apple } from "next/font/google";
import "./globals.css";
import config from "@/birthday.config";

const display = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-display" });
const text = Newsreader({ style: ["normal", "italic"], subsets: ["latin"], axes: ["opsz"], variable: "--font-text" });
const hand = Homemade_Apple({ weight: "400", subsets: ["latin"], variable: "--font-hand" });

const shownName = (config.linkPreview?.name || config.herName).trim();

// absolute address for the link-preview image (Vercel provides the production domain)
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: `For ${shownName} ♡`,
  description: "Something's waiting for you. Open it somewhere quiet, sound on.",
  robots: { index: false, follow: false },
  openGraph: {
    title: `For ${shownName} ♡`,
    description: "Something's waiting for you. Open it somewhere quiet, sound on.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#14070b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${hand.variable}`}>
      <body>{children}</body>
    </html>
  );
}
