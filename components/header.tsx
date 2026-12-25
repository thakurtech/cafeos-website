import Link from "next/link";
import { Logo } from "./logo";

export function Header() {
  return (
    <header className="top">
      <Link className="logo" href="/"><Logo /></Link>
      <nav aria-label="Main">
        <Link href="/#features">Features</Link>
        <Link href="/#plans">Plans</Link>
        <Link href="/contact">Contact</Link>
      </nav>
      <Link className="btn dark" href="/#signup">Sign up</Link>
    </header>
  );
}
