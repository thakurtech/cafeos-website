"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { compare } from "@/content/site";
import { fx } from "@/lib/sound";
import { Icon } from "./icon";

/** The fair comparison as cards that flip. One switch turns them all in a wave, a tap turns one. Words are in content/site.ts. */
export function Versus() {
  const [us, setUs] = useState<boolean[]>(() => compare.map(() => true)), box = useRef<HTMLDivElement>(null), touched = useRef(false);
  const all = (v: boolean, loud = true) => { setUs(compare.map(() => v)); if (loud) compare.forEach((_, i) => setTimeout(() => fx("flip", v ? i : 5 - i), i * 60)); }, ours = us.filter(Boolean).length > compare.length / 2;
  useEffect(() => { // starts on the usual POS while nobody is looking, then turns over in front of the visitor
    const el = box.current!; if (matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < innerHeight) return;
    all(false, false); let t = 0;
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); t = window.setTimeout(() => { if (!touched.current) all(true); }, 650); }, { rootMargin: "0px 0px -45% 0px" });
    io.observe(el); return () => { io.disconnect(); clearTimeout(t); };
  }, []);
  return (
    <div ref={box}>
      <div className="vs-switch" role="group" aria-label="Show answers for" data-us={ours}>
        <button type="button" aria-pressed={!ours} onClick={() => { touched.current = true; all(false); }}>A usual POS</button>
        <button type="button" aria-pressed={ours} onClick={() => { touched.current = true; all(true); }}>CafeOS</button>
      </div>
      <ul className="vs-cards">
        {compare.map((c, i) => (
          <li key={c.what} className={c.wide ? "wide" : ""} style={{ "--c": c.colour, "--t": c.dark ? "#141c18" : "#fff", "--i": i } as CSSProperties}>
            <button type="button" className={us[i] ? "vs-card us" : "vs-card"} onClick={() => { touched.current = true; navigator.vibrate?.(8); fx("flip", i); setUs((a) => a.map((x, j) => (j === i ? !x : x))); }}>
              <span className="vs-face vs-them" aria-hidden={us[i]}><small>{c.what}</small><span><b>A usual POS</b>{c.pos}</span></span>
              <span className="vs-face vs-ours" aria-hidden={!us[i]}><Icon name={c.icon} /><small>{c.what}</small><span><strong>{c.big}</strong>{c.us}</span></span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
