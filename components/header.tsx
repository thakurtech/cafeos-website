import Link from "next/link";
import { Lamp } from "./light";
import { Logo } from "./logo";

export function Header() {
  return (
    <header className="top">
      <Link className="logo" href="/"><Logo /></Link>
      <nav aria-label="Main"><Link href="/#plans">Prices</Link><Link href="/contact">Contact</Link><Lamp /></nav>
    </header>
  );
}
