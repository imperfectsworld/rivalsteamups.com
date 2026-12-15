import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import WelcomeBack from "./WelcomeBack";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://rivalsteamups.com"),
  title: "Marvel Rivals Teamups — Live Community Voting | Season 11.5",
  description: "Compare every Marvel Rivals Season 11.5 Team-Up, see Team-Up results by rank and platform, explore Dracula, and cast your vote.",
  alternates: { canonical: "/", languages: { en: "/", es: "/es", "x-default": "/" } },
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: "/favicon-96x96.png", type: "image/png", sizes: "96x96" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", type: "image/png", sizes: "180x180" }],
  },
  openGraph: {
    title: "Marvel Rivals Teamups — Live Community Voting | Season 11.5",
    description: "Compare Season 11.5 Team-Ups, explore Dracula, watch hero guides, and see Team-Up results by rank and platform.",
    type: "website",
    images: [{ url: "/og-rivalsteamups-v3.png", width: 1672, height: 943, alt: "Rivals Team-Up community meta" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Marvel Rivals Teamups — Live Community Voting | Season 11.5",
    description: "Watch hero guides, compare Marvel Rivals Team-Ups, and vote with the Season 11.5 community.",
    images: ["/og-rivalsteamups-v3.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const websiteData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Marvel Rivals Team-Ups — Season 11.5",
    alternateName: "RivalsTeamups.com",
    url: "https://rivalsteamups.com",
    description: "Season 11.5 Marvel Rivals Team-Up community voting with Dracula, Team-Up results, hero watch pages, rank filters, and player insights.",
    dateModified: "2026-12-09",
  };
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-MCKT43QC');` }} />
        <script
          type="text/javascript"
          async
          data-noptimize="1"
          data-cfasync="false"
          src="//scripts.scriptwrapper.com/tags/03568703-34c7-4e62-b073-a1491d1fbc8b.js"
        />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-MCKT43QC" height="0" width="0" style={{ display: "none", visibility: "hidden" }} /></noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteData) }} />
        {children}
        <WelcomeBack />
      </body>
    </html>
  );
}
