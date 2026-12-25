import Link from "next/link";
import { whatsapp } from "@/lib/logic";

export function Header() {
  return (
    <header className="top">
      <div className="wrap top-in">
        <Link className="logo" href="/">CafeOS</Link>
        <nav aria-label="Main">
          <Link href="/#features">Features</Link>
          <Link href="/#plans">Plans</Link>
          <Link href="/#questions">Questions</Link>
        </nav>
        <a className="btn btn-small btn-ink" href={whatsapp("Hi CafeOS, I'd like to know more.")} target="_blank" rel="noopener">
          WhatsApp us
        </a>
      </div>
    </header>
  );
}
