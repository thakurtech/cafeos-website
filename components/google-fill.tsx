"use client";

import { useEffect, useRef } from "react";
import { readGoogleProfile } from "@/lib/logic";

/** Google fills in the name and email. It does not create an account and nothing is trusted for access.
 *  Shows only when NEXT_PUBLIC_GOOGLE_CLIENT_ID is set (Google Cloud, OAuth client, Web application). */
const id = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

type Gsi = { accounts: { id: { initialize(o: object): void; renderButton(el: HTMLElement, o: object): void } } };

export function GoogleFill({ done }: { done: (name: string, email: string) => void }) {
  const at = useRef<HTMLDivElement>(null);
  const cb = useRef(done);
  useEffect(() => { cb.current = done; });
  useEffect(() => {
    if (!id) return;
    const show = () => {
      const g = (window as unknown as { google?: Gsi }).google;
      if (!g || !at.current) return;
      g.accounts.id.initialize({ client_id: id, callback: (r: { credential: string }) => { const p = readGoogleProfile(r.credential); if (p) cb.current(p.name, p.email); } });
      g.accounts.id.renderButton(at.current, { theme: "outline", size: "large", shape: "pill", text: "continue_with", width: Math.min(400, at.current.clientWidth) });
    };
    if ((window as unknown as { google?: Gsi }).google) return show();
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = show;
    document.head.append(s);
  }, []);
  if (!id) return null;
  return <div className="google"><div ref={at} /><p>Fills in your name and email. It doesn&rsquo;t create an account.</p></div>;
}
