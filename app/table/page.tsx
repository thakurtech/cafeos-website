import type { Metadata } from "next";
import "../home.css";
import { GuestTable } from "@/components/guest-table";

export const metadata: Metadata = { title: "Order from the table", robots: { index: false } };

export default function Table() {
  return <GuestTable />;
}
