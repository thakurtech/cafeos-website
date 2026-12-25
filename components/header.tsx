import Link from "next/link";

export function Header() {
  return (
    <header className="top">
      <Link className="logo" href="/">CafeOS</Link>
      <nav aria-label="Main">
        <Link href="/#features">Features</Link>
        <Link href="/#plans">Plans</Link>
        <Link href="/#questions">Questions</Link>
      </nav>
      <Link className="btn dark" href="/#signup">Sign up</Link>
    </header>
  );
}
