"use client";

import { useEffect, useState } from "react";
import { cleanName, whatsapp } from "@/lib/logic";
import { GuestPhone } from "./guests";

/** Opened by a QR code or a link: the guest's menu on the phone in your hand. The cafe's name comes after the # so it never reaches a server. */
export function GuestTable() {
  const [cafe, setCafe] = useState("");
  useEffect(() => {
    const read = () => { try { setCafe(cleanName(decodeURIComponent(location.hash.slice(1)))); } catch { setCafe(""); } };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  return (
    <main className="hp tb" id="main">
      <h1 className="sr">Order from the table</h1>
      <GuestPhone className="tb-all" cafe={cafe || undefined} />
      <div className="tb-bar"><p>You&rsquo;re the guest. It&rsquo;s a demo, nothing is charged.</p><a href={whatsapp(`Hi CafeOS, I tried the table demo. I'd like it for ${cafe || "my cafe"}.`)} target="_blank" rel="noopener">Get it for {cafe && cafe.length < 15 ? cafe : "my cafe"}</a></div>
    </main>
  );
}
