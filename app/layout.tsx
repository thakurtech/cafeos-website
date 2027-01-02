import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LightFirst } from "@/components/light";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/url";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "CafeOS: your cafe, your customers", template: "%s | CafeOS" },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, locale: "en_IN", description: site.description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#f3eee5" }; // components/light.tsx darkens it in the evening

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <body>
        <LightFirst />
        <a className="skip" href="#main">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
