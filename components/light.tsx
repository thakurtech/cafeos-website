"use client";

import { useEffect, useState } from "react";

const KEY = "cafeos-light", DARK = "#120c08", PALE = "#f3eee5";
/** The cafe is bright by day and lamp-lit from six in the evening to six in the morning, by the visitor's own clock. Runs before the first paint, so an evening never flashes white. */
export const LightFirst = () => <script dangerouslySetInnerHTML={{ __html: `try{var k=sessionStorage.getItem("${KEY}"),h=new Date().getHours();if(k==="evening"||k!=="day"&&(h>17||h<6)){document.documentElement.dataset.night="on";var m=document.querySelector('meta[name="theme-color"]');if(m)m.content="${DARK}"}}catch(e){}` }} />;

/** The lamp over the counter. A tap turns it on or off, and the whole cafe goes with it. */
export function Lamp() {
  const [on, setOn] = useState(false); useEffect(() => setOn(!!document.documentElement.dataset.night), []);
  const turn = () => {
    const to = !on, d = document.documentElement, put = () => { if (to) d.dataset.night = "on"; else delete d.dataset.night; document.querySelector('meta[name="theme-color"]')?.setAttribute("content", to ? DARK : PALE); }; setOn(to); try { sessionStorage.setItem(KEY, to ? "evening" : "day"); } catch { /* a private window */ }
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return put(); d.classList.add("dimming"); document.startViewTransition(put).finished.finally(() => d.classList.remove("dimming"));
  };
  return <button type="button" className="lamp" aria-pressed={on} aria-label="Lamps" title={on ? "Turn the lamps off" : "Turn the lamps on"} onClick={turn}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500v4.200M4.800 15.200a7.200 7.200 0 0 1 14.400 0z" /><path className="lit" d="M8.800 18.400 7.700 21M12 18.700V21.400M15.200 18.400l1.100 2.600" /></svg></button>;
}
