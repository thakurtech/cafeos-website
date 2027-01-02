import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "@fontsource-variable/rethink-sans/index.css";
import "./globals.css";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/url";

/** The big letters: Anton, only what we write in capitals, numbers and the rupee sign. lib/letters.ts holds their widths. */
const anton = localFont({ src: "./type/anton.woff2", variable: "--anton", weight: "400", display: "block", adjustFontFallback: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "CafeOS: billing and ordering for cafes", template: "%s | CafeOS" },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, locale: "en_IN", description: site.description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#eef0eb" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={anton.variable}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
