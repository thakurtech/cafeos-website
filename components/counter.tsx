"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { counter } from "@/content/site";
import type { Act } from "@/lib/counter";

type Live = { act: (a: Act) => void; hello: () => void; free: () => void };

/**
 * The cafe counter from the CafeOS ad, in 3D and live. Tap a thing and it does its job, drag it and it turns.
 * A still picture of the same scene shows first and stays if the phone can't draw 3D or is saving data.
 */
export function Counter() {
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), live = useRef<Live | null>(null), wanted = useRef<Act | null>(null);
  const [on, setOn] = useState(false), [at, setAt] = useState<Act | null>(null), [glow, setGlow] = useState("#d2400d");
  useEffect(() => {
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData; if (saving) return;
    let gone = false, idle = 0, late: ReturnType<typeof setTimeout> | undefined;
    const start = async () => {
      try {
        const { mountCounter } = await import("@/lib/counter"); if (gone) return;
        const made = await mountCounter(host.current!, canvas.current!, { link: `${location.origin}/table`, calm: matchMedia("(prefers-reduced-motion: reduce)").matches, picked: (a, c) => { setAt(a); setGlow(c); }, failed: () => { live.current = null; setOn(false); } });
        if (gone) return made.free();
        live.current = made; setOn(true); if (wanted.current) made.act(wanted.current); else late = setTimeout(made.hello, 500);
      } catch { /* no 3D here: the picture stays */ }
    };
    const soon = () => { if ("requestIdleCallback" in window) idle = requestIdleCallback(() => void start(), { timeout: 1500 }); else late = setTimeout(() => void start(), 200); };
    if (document.readyState === "complete") soon(); else addEventListener("load", soon, { once: true });
    return () => { gone = true; removeEventListener("load", soon); if (idle) cancelIdleCallback(idle); clearTimeout(late); live.current?.free(); live.current = null; };
  }, []);
  const pick = (a: Act) => { if (live.current) live.current.act(a); else { wanted.current = a; setAt(a); } };
  const now = counter.acts.find((a) => a.id === at);
  return (
    <div className={on ? "ct live" : "ct"} style={{ "--glow": glow } as CSSProperties}>
      <div className="ct-stage" ref={host}>
        <picture><source media="(max-width: 45rem)" srcSet="/counter/tall.webp" /><img src="/counter/wide.webp" width={1665} height={649} alt="A cafe counter with a kitchen screen, the cafe's own app on a phone, a QR table card, a printed bill, a gift box and coffee cups" fetchPriority="high" /></picture>
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <div className="ct-foot">
        <p className="ct-say" aria-live="polite" key={at ?? "hint"}>{now ? <><b>{now.title}</b> {now.text}{now.link && <> <a href={now.link[1]} target="_blank" rel="noopener">{now.link[0]}</a></>}</> : counter.hint}</p>
        <div className="ct-pick" role="group" aria-label="Things on the counter">{counter.acts.map((a) => <button type="button" key={a.id} aria-pressed={a.id === at} onClick={() => pick(a.id)}>{a.name}</button>)}</div>
      </div>
    </div>
  );
}
