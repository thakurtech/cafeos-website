import Link from "next/link";
import { site } from "@/content/site";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <Link className="logo" href="/"><Logo /></Link>
        <nav aria-label="Footer">
          <Link href="/#features">Features</Link>
          <Link href="/#plans">Plans</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/refunds">Refunds</Link>
          <a href={`tel:+${site.phone}`}>{site.phoneDisplay}</a>
        </nav>
        <p>Made in India for Indian cafes. People, names and numbers shown in the examples are samples.</p>
      </div>
    </footer>
  );
}
