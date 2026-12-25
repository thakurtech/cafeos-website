import type { Metadata, Viewport } from "next";
import "@fontsource-variable/rethink-sans/index.css";
import "./globals.css";
import { site } from "@/content/site";

const url =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: { default: "CafeOS: your cafe, your customers", template: "%s | CafeOS" },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, locale: "en_IN", description: site.description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#eef0eb" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
