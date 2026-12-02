import type { Metadata } from "next";
import { Manrope, Inter, Instrument_Serif } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-manrope",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "MOMENT — Make every moment count",
    template: "%s · MOMENT",
  },
  description:
    "A calm, cinematic personal productivity platform for tasks, projects, habits, goals, scheduling, focus sessions, insights, and notes—without the noise.",
  openGraph: {
    title: "MOMENT — Make every moment count",
    description:
      "A calm, warm-gold-on-obsidian workspace for daily planning, deep focus, and measurable clarity.",
    type: "website",
    url: siteUrl,
    siteName: "MOMENT",
  },
  twitter: {
    card: "summary_large_image",
    title: "MOMENT — Make every moment count",
    description:
      "A calm, cinematic personal productivity platform for daily planning, deep focus, and clarity.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${manrope.variable} ${inter.variable} ${instrumentSerif.variable}`}
    >
      <body className="bg-bg text-text antialiased selection:bg-gold/30 selection:text-text">
        {children}
      </body>
    </html>
  );
}
