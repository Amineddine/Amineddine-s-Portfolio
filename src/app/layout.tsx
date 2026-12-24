import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PersonaProvider } from "@/context/PersonaContext";
import { PostsProvider } from "@/context/PostsContext";
import { getPostSummaries } from "@/lib/blog";
import LenisProvider from "@/components/netflix/LenisProvider";
import { OG_IMAGE, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Amineddine Znin — Web Developer in Marrakech, Morocco",
  description:
    "Websites, AI automation and security for businesses that want to look better, sell more and run smoother. Freelance developer in Marrakech, working worldwide.",
  keywords: [
    "Amineddine Znin",
    "software developer Morocco",
    "freelance web developer Morocco",
    "cybersecurity engineer Morocco",
    "detection engineering",
    "MITRE ATT&CK",
    "Sigma rules",
    "AI automation developer",
    "Next.js developer Marrakech",
    "SOC tooling",
  ],
  authors: [{ name: "Amineddine Znin", url: SITE_URL }],
  creator: "Amineddine Znin",
  publisher: "Amineddine Znin",
  category: "technology",
  applicationName: "Amineddine Znin — Portfolio",
  formatDetection: { email: false, address: false, telephone: false },
  openGraph: {
    title: "Amineddine Znin — Now Streaming",
    description:
      "One developer, three narrations. A streaming-style portfolio of web, security and AI-automation work.",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "AZ — Amineddine Znin · Web, Security and AI Automation · Now Showing",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Amineddine Znin — Now Streaming",
    description: "Pick a profile. Same work, told in your language.",
    images: [OG_IMAGE],
  },
  robots: { index: true, follow: true },
  appleWebApp: { title: "Amineddine", capable: true, statusBarStyle: "black-translucent" },
  manifest: "/favicons/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicons/favicon.ico" },
    ],
    apple: "/favicons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#141414",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        {/* in <head> directly: per-page `alternates` would replace a metadata-level entry */}
        <link rel="alternate" type="application/rss+xml" title="Amineddine Znin — Blog" href="/blog/feed.xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=Bebas+Neue&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <PersonaProvider>
          <PostsProvider posts={getPostSummaries()}>
            <LenisProvider>{children}</LenisProvider>
          </PostsProvider>
        </PersonaProvider>
      </body>
    </html>
  );
}
