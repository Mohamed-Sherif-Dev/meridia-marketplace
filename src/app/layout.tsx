import type { Metadata } from "next";
import {
  Amiri,
  Cormorant_Garamond,
  IBM_Plex_Sans_Arabic,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans-en",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif-en",
  display: "swap",
});

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans-ar",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-serif-ar",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "MERIDIA | Global Luxury Travel & Hospitality Marketplace",
    template: "%s | MERIDIA",
  },
  description:
    "Discover curated luxury hotels, flights, private cars, tours, and bespoke multi-vendor travel experiences worldwide.",
  applicationName: "MERIDIA",
  openGraph: {
    type: "website",
    siteName: "MERIDIA",
    title: "MERIDIA | Global Luxury Travel & Hospitality Marketplace",
    description:
      "Search, compare, book, and manage your entire global journey in one unified luxury marketplace.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${cormorantGaramond.variable} ${ibmPlexSansArabic.variable} ${amiri.variable}`}
    >
      <body className="min-h-screen bg-brand-ivory font-sans text-brand-ink antialiased">
        {children}
      </body>
    </html>
  );
}