"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { counter } from "@/content/site";
import type { Act } from "@/lib/counter";

type Live = { act: (a: Act, hand?: boolean) => void; rest: () => void; hello: () => void; free: () => void };
const EACH = 2300;

/**
 * The cafe counter from the CafeOS film, in 3D and live. Tap a thing and it does its job, pick it up and throw it.
 * Until someone touches it, it shows each thing once. A still picture of the same scene comes first and stays if the phone can't draw 3D or is saving data.
 */
export function Counter() {
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), row = useRef<HTMLDivElement>(null), live = useRef<Live | null>(null), wanted = useRef<Act | null>(null);
  const [on, setOn] = useState(false), [at, setAt] = useState<Act | null>(null), [glow, setGlow] = useState("#d2400d"), [tour, setTour] = useState(-1), [seen, setSeen] = useState(true);
  useEffect(() => {
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData; if (saving) return;
    let gone = false, idle = 0; const later: ReturnType<typeof setTimeout>[] = [], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = async () => {
      try {
        const { mountCounter } = await import("@/lib/counter"); if (gone) return;
        const made = await mountCounter(host.current!, canvas.current!, { link: `${location.origin}/table`, calm, picked: (a, c) => { setAt(a); setGlow(c); }, touched: () => setTour(-1), failed: () => { live.current = null; setOn(false); } });
        if (gone) return made.free();
        live.current = made; setOn(true); if (wanted.current) return made.act(wanted.current);
        later.push(setTimeout(made.hello, 200)); if (!calm) later.push(setTimeout(() => { if (!wanted.current) setTour(0); }, 1500));
      } catch { /* no 3D here: the picture stays */ }
    };
    if ("requestIdleCallback" in window) idle = requestIdleCallback(() => void start(), { timeout: 400 }); else later.push(setTimeout(() => void start(), 60));
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.25 }); io.observe(host.current!);
    return () => { gone = true; io.disconnect(); if (idle) cancelIdleCallback(idle); later.forEach(clearTimeout); live.current?.free(); live.current = null; };
  }, []);
  useEffect(() => { // shows one thing after another, only while it is on screen
    if (tour < 0 || !seen) return;
    if (tour >= counter.acts.length) { live.current?.rest(); setTour(-1); return; }
    live.current?.act(counter.acts[tour].id, false); const t = setTimeout(() => setTour(tour + 1), EACH); return () => clearTimeout(t);
  }, [tour, seen]);
  useEffect(() => { const r = row.current, b = r?.querySelector<HTMLElement>('[aria-pressed="true"]'); if (r && b) r.scrollTo({ left: b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2, behavior: "smooth" }); }, [at]);
  const pick = (a: Act) => { wanted.current = a; setTour(-1); if (live.current) live.current.act(a); else setAt(a); };
  const now = counter.acts.find((a) => a.id === at), touring = tour >= 0;
  return (
    <div className={on ? "ct live" : "ct"} style={{ "--glow": glow, "--each": `${EACH}ms` } as CSSProperties}>
      <div className="ct-stage" ref={host}>
        <picture><source media="(max-width: 45rem)" srcSet="/counter/tall.webp" /><img src="/counter/wide.webp" width={1665} height={649} alt="A cafe counter with a kitchen screen, the cafe's own app on a phone, a QR table card, a printed bill, a gift box and coffee cups" fetchPriority="high" /></picture>
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <div className="ct-foot">
        <p className="ct-say" aria-live={touring ? "off" : "polite"} key={at ?? "hint"}>{now ? <><b>{now.title}</b> {now.text}{now.link && <> <a href={now.link[1]} target="_blank" rel="noopener">{now.link[0]}</a></>}</> : counter.hint}</p>
        <div className="ct-row">
          <div className="ct-pick" ref={row} role="group" aria-label="Things on the counter">{counter.acts.map((a) => <button type="button" key={a.id} className={touring && seen && a.id === at ? "run" : undefined} aria-pressed={a.id === at} onClick={() => pick(a.id)}>{a.name}</button>)}</div>
          {on && <button type="button" className="ct-auto" aria-label={touring ? "Pause" : "Show me everything"} onClick={() => { wanted.current = "scan"; setTour(touring ? -1 : 0); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={touring ? "M7 5h3.500v14H7zM13.500 5H17v14h-3.500z" : "M8 5v14l11-7z"} /></svg></button>}
        </div>
      </div>
    </div>
  );
}
