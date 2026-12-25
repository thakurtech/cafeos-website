import Link from "next/link";
import { Header } from "@/components/header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="wrap prose">
        <h1>That page isn&rsquo;t on the menu</h1>
        <p>The link may be old or mistyped.</p>
        <Link className="btn btn-ink" href="/">Go to the home page</Link>
      </main>
    </>
  );
}
