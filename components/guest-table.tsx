"use client";

import { useEffect, useState } from "react";
import { dishes } from "@/content/site";
import { cleanName, rupees } from "@/lib/logic";
import { Table } from "./scenes";

/** Opened by a QR code on a sales visit: a guest's menu with the cafe's name on it. The name comes after the #, so it never reaches a server. */
export function GuestTable() {
  const [cafe, setCafe] = useState(""), [n, setN] = useState<number[]>(dishes.map(() => 0)), [sent, setSent] = useState(false), count = n.reduce((a, b) => a + b, 0), total = Math.round(dishes.reduce((s, d, i) => s + d.price * n[i], 0) * 1.05);
  useEffect(() => { const read = () => { try { setCafe(cleanName(decodeURIComponent(location.hash.slice(1)))); } catch { setCafe(""); } }; read(); addEventListener("hashchange", read); return () => removeEventListener("hashchange", read); }, []);
  return (
    <main className="home gt" id="main"><section className="st st-table"><div className="room seat" aria-hidden="true" />
      <header><h1>{cafe || "Your cafe"}</h1><p>Table 4. This is a demo, so nothing is ordered.</p></header>
      <Table n={n} add={(i) => { setSent(false); setN(n.map((v, j) => (i === j ? Math.min(9, v + 1) : v))); }}><p className="slip" role="status">{sent ? <><span><b>In the kitchen</b><small>Want this for real?</small></span><a className="btn" href={`/start${cafe ? `#cafe=${encodeURIComponent(cafe)}` : ""}`}>See it all</a></> : count ? <><span><small>{count} {count === 1 ? "thing" : "things"}</small><b>{rupees(total)}</b></span><button type="button" className="btn" onClick={() => setSent(true)}>Send it</button></> : <span><b>What will it be?</b><small>Swipe, then tap the plus</small></span>}</p></Table>
    </section></main>
  );
}
