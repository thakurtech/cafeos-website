import type { Metadata } from "next";
import { Tour } from "@/components/tour";
import "./tour.css";

export const metadata: Metadata = { title: "See your cafe on CafeOS", description: "Type your cafe's name and see its website, kitchen and sales working in front of you. Then get it for real.", alternates: { canonical: "/start" } };

export default function Start() { return <main id="main"><h1 className="sr">See your cafe on CafeOS</h1><Tour /></main>; }
