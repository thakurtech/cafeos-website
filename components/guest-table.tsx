"use client";

import { useEffect, useState } from "react";
import { cleanName, whatsapp } from "@/lib/logic";
import { OrderMenu } from "./order-menu";

/** Opened by the QR code. The cafe's name comes after the # so it never reaches a server. */
export function GuestTable() {
  const [cafe, setCafe] = useState("");
  useEffect(() => {
    const read = () => { try { setCafe(cleanName(decodeURIComponent(location.hash.slice(1)))); } catch { setCafe(""); } };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  return (
    <main className="guest" id="main">
      <p className="guest-note">You are the guest now. This is a demo, so nothing is charged.</p>
      <div className="guest-phone"><OrderMenu cafe={cafe} /></div>
      <h1>Your guests could order like this.</h1>
      <div className="row">
        <a className="btn" href={whatsapp(`Hi CafeOS, I tried the table demo. I'd like it for ${cafe || "my cafe"}.`)} target="_blank" rel="noopener">Get it for {cafe || "my cafe"}</a>
        <a className="btn line" href="/">See everything</a>
      </div>
    </main>
  );
}
