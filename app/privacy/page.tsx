import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Privacy", description: "What this website does with your details." };

export default function Privacy() {
  return (
    <>
      <Header />
      <main id="main" className="wrap prose">
        <h1>Privacy</h1>
        <p>This page covers the CafeOS website. It does not cover the CafeOS app.</p>
        <h2>What we collect here</h2>
        <p>
          The website has no accounts, no tracking cookies and no database. The demo form and the question box
          write a WhatsApp message on your device. We receive your details only if you press send.
        </p>
        <h2>After you message or call us</h2>
        <p>We use your name, number and cafe details to answer you and set up a demo. WhatsApp handles the message under its own privacy policy.</p>
        <h2>Hosting</h2>
        <p>Our hosting provider keeps standard server logs, such as IP addresses, to run the site and keep it secure.</p>
        <h2>Ask us to delete your details</h2>
        <p>Message or call <a href={`tel:+${site.phone}`}>{site.phoneDisplay}</a>.</p>
      </main>
      <Footer />
    </>
  );
}
