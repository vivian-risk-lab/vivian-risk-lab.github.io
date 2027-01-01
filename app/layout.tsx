import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Newsreader, Source_Sans_3 } from "next/font/google";
import { LanguageProvider, SkipLink } from "./components/LanguageProvider";
import "./globals.css";

const serif = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const sans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://vivian-risk-lab.github.io"
).replace(/\/$/, "");
const CANONICAL_URL = `${SITE_URL}/`;
const OG_IMAGE = `${SITE_URL}/og.jpg`;
const DESCRIPTION =
  "Plain-math 2% risk sizing and trading spreadsheets for US stocks and options. Size credit spreads, stocks, and cash-secured puts against a risk cap and a capital cap.";

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: "Vivian Risk Lab — 2% Risk Sizing for US Stocks and Options",
  description: DESCRIPTION,
  alternates: {
    canonical: CANONICAL_URL,
  },
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    type: "website",
    url: CANONICAL_URL,
    siteName: "Vivian Risk Lab",
    title: "Vivian Risk Lab",
    description: "Plain-math 2% risk sizing and trading spreadsheets for US stocks and options.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, type: "image/jpeg" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vivian Risk Lab",
    description: "Plain-math 2% risk sizing and trading spreadsheets for US stocks and options.",
    images: [OG_IMAGE],
  },
};

export const viewport: Viewport = {
  themeColor: "#10192b",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
        <LanguageProvider>
          <SkipLink />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
