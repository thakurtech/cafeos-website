"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { sites } from "@/content/site";
import { Big } from "./big";

/** Five phones in a row, each with one design. The front one plays a film of the real page. Only that film is fetched. */
export function Sites() {
  const [at, setAt] = useState(1), [near, setNear] = useState(false), [ready, setReady] = useState(false), [still, setStill] = useState(false), stage = useRef<HTMLDivElement>(null), film = useRef<HTMLVideoElement>(null), hold = useRef<{ x: number; moved: boolean; at: number; v: number } | null>(null);
  const go = (i: number) => { const n = Math.max(0, Math.min(sites.looks.length - 1, i)); if (n !== at) { setReady(false); setAt(n); } };
  useEffect(() => { const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { threshold: 0.35 }); io.observe(stage.current!); return () => io.disconnect(); }, []);
  useEffect(() => { const v = film.current; if (!v) return; if (near && !still && !matchMedia("(prefers-reduced-motion: reduce)").matches) void v.play().catch(() => {}); else v.pause(); }, [near, at, still]);
  // the phones follow the finger, then settle on the nearest one; a quick flick goes one further
  const place = (n: number, held: boolean) => { const el = stage.current!; el.classList.toggle("held", held); el.style.setProperty("--at", String(n)); };
  const let_go = () => { const h = hold.current; if (!h?.moved) return; const n = Math.round(h.at + Math.max(-0.6, Math.min(0.6, h.v * 1.6))); const end = Math.max(0, Math.min(sites.looks.length - 1, n)); place(end, false); go(end); };
  const swipe = {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => { hold.current = { x: e.clientX, moved: false, at, v: 0 }; },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => { const h = hold.current; if (!h || !e.buttons) return; const d = e.clientX - h.x; if (!h.moved) { if (Math.abs(d) < 6) return; h.moved = true; e.currentTarget.setPointerCapture(e.pointerId); } const w = e.currentTarget.querySelector<HTMLElement>(".st-phone")!.offsetWidth * 1.1; h.x = e.clientX; h.v = h.v * 0.6 - (d / w) * 2; h.at = Math.max(-0.35, Math.min(sites.looks.length - 0.65, h.at - d / w)); place(h.at, true); },
    onPointerUp: let_go, onPointerCancel: let_go,
    onClickCapture: (e: React.MouseEvent) => { if (hold.current?.moved) { e.preventDefault(); e.stopPropagation(); } hold.current = null; },
  };
  return (
    <section className="po po-sites" id="website" data-say="sites" aria-labelledby="t-sites">
      <div className="po-say"><Big id="t-sites" lines={sites.title} /><p>{sites.text}</p></div>
      <div className="st-stage" ref={stage} style={{ "--at": at } as CSSProperties} {...swipe}>
        {sites.looks.map((l, i) => <button type="button" key={l.id} className="st-phone" tabIndex={-1} aria-hidden="true" aria-pressed={i === at} style={{ "--i": i } as CSSProperties} onClick={() => go(i)} onDragStart={(e) => e.preventDefault()}>
          <img src={`/sites/${l.id}.webp`} width={540} height={1108} alt="" loading="lazy" draggable={false} />
          {i === at && near && <video ref={film} src={`/sites/${l.id}.mp4`} muted loop playsInline preload="auto" style={{ opacity: ready ? 1 : 0 }} onPlaying={() => setReady(true)} />}
        </button>)}
      </div>
      <div className="st-foot">
        <div className="st-pick" role="group" aria-label="Designs">{sites.looks.map((l, i) => <button type="button" key={l.id} aria-pressed={i === at} onClick={() => go(i)}>{l.name}</button>)}</div>
        <button type="button" className="st-still" onClick={() => setStill(!still)}>{still ? "Play the film" : "Pause the film"}</button>
        <p className="st-say" aria-live="polite">{sites.looks[at].line}</p>
        <p className="po-note">{sites.note}</p>
      </div>
    </section>
  );
}
