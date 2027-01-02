import type { Metadata } from "next";
import { GuestTable } from "@/components/guest-table";
import "../home.css";

export const metadata: Metadata = { title: "Order from the table", robots: { index: false } };

export default function Table() {
  return <GuestTable />;
}
