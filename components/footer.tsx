import Link from "next/link";
import { site } from "@/content/site";

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <span className="logo">CafeOS</span>
        <p>Made in India for Indian cafes. People, names and numbers on this page are samples.</p>
        <nav aria-label="Footer">
          <Link href="/#plans">Plans</Link>
          <Link href="/privacy">Privacy</Link>
          <a href={`tel:+${site.phone}`}>{site.phoneDisplay}</a>
        </nav>
      </div>
    </footer>
  );
}
