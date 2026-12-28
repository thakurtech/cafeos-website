import type { Metadata } from "next";
import { Header } from "@/components/header";
import { LinkMaker } from "@/components/link-maker";

/** For the CafeOS team: a link that opens the demo with one cafe's name already on it. Not listed anywhere, and nothing private is in it. */
export const metadata: Metadata = { title: "Make a demo link", robots: { index: false, follow: false } };

export default function Page() { return <><Header /><main id="main" className="wrap mk"><LinkMaker /></main></>; }
