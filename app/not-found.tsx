import type { CSSProperties } from "react";
import Link from "next/link";
import { Big } from "@/components/big";
import { Header } from "@/components/header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="pt" style={{ "--g": "#6d2350", "--head": "#f6b03c", minHeight: "80svh" } as CSSProperties}>
        <Big as="h1" lines={["Nothing", "here."]} />
        <p>The link may be old or mistyped.</p>
        <Link className="btn" href="/">Go to the home page</Link>
      </main>
    </>
  );
}
