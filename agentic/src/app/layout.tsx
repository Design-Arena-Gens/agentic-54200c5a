import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://agentic-54200c5a.vercel.app"),
  title: {
    default: "Google Clone – Agentic Search",
    template: "%s · Agentic Search",
  },
  description:
    "An immersive Google-style search experience with instant results, knowledge panels, news highlights, and image discovery.",
  keywords: [
    "google clone",
    "search engine",
    "next.js search",
    "agentic search",
  ],
  openGraph: {
    title: "Agentic Search",
    description:
      "Reimagined Google-inspired search, built with Next.js and live data sources.",
    type: "website",
    url: "https://agentic-54200c5a.vercel.app",
  },
  twitter: {
    card: "summary_large_image",
    title: "Agentic Search",
    description:
      "Try a fast Google-style search interface powered by live knowledge sources.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable}`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
