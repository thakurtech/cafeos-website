import Link from "next/link";
import { Header } from "@/components/header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="wrap prose">
        <h1>Page not found</h1>
        <p>The link may be old or mistyped.</p>
        <Link className="btn btn-main" href="/">Go to the home page</Link>
      </main>
    </>
  );
}
