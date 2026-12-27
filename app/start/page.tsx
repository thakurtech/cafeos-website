import type { Metadata } from "next";
import Link from "next/link";
import { Guide } from "@/components/guide";
import { Logo } from "@/components/logo";
import { SignUp } from "@/components/sign-up";

export const metadata: Metadata = { title: "Sign up", description: "Four quick questions, then our team calls you to set up CafeOS for your cafe.", alternates: { canonical: "/start" } };

export default function Start() {
  return (
    <div className="start">
      <header className="top"><Link className="logo" href="/"><Logo /></Link><Link href="/">Close</Link></header>
      <main id="main" className="wrap"><h1 className="sr">Sign up for CafeOS</h1><SignUp /></main>
      <Guide form />
    </div>
  );
}
