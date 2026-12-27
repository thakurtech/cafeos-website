"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { sites } from "@/content/site";

/** Five phones in a row, each with one design. The front one plays a film of the real page. Only that film is fetched. */
export function Sites() {
  const [at, setAt] = useState(1), [near, setNear] = useState(false), [ready, setReady] = useState(false), [still, setStill] = useState(false), stage = useRef<HTMLDivElement>(null), film = useRef<HTMLVideoElement>(null), hold = useRef<{ x: number; moved: boolean } | null>(null);
  const go = (i: number) => { const n = Math.max(0, Math.min(sites.looks.length - 1, i)); if (n !== at) { setReady(false); setAt(n); } };
  useEffect(() => { const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { threshold: 0.35 }); io.observe(stage.current!); return () => io.disconnect(); }, []);
  useEffect(() => { const v = film.current; if (!v) return; if (near && !still && !matchMedia("(prefers-reduced-motion: reduce)").matches) void v.play().catch(() => {}); else v.pause(); }, [near, at, still]);
  const swipe = {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => { hold.current = { x: e.clientX, moved: false }; },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => { const h = hold.current; if (!h || !e.buttons) return; const d = e.clientX - h.x; if (Math.abs(d) < 45) return; h.moved = true; h.x = e.clientX; go(at - Math.sign(d)); },
    onClickCapture: (e: React.MouseEvent) => { if (hold.current?.moved) { e.preventDefault(); e.stopPropagation(); } hold.current = null; },
  };
  return (
    <section className="sites" id="website" aria-labelledby="t-sites">
      <div className="wrap"><h2 id="t-sites">{sites.title}</h2><p className="lead">{sites.text}</p></div>
      <div className="st-stage" ref={stage} style={{ "--at": at } as CSSProperties} {...swipe}>
        {sites.looks.map((l, i) => <button type="button" key={l.id} className="st-phone" tabIndex={-1} aria-hidden="true" aria-pressed={i === at} style={{ "--i": i } as CSSProperties} onClick={() => go(i)} onDragStart={(e) => e.preventDefault()}>
          <img src={`/sites/${l.id}.webp`} width={540} height={1108} alt="" loading="lazy" draggable={false} />
          {i === at && near && <video ref={film} src={`/sites/${l.id}.mp4`} muted loop playsInline preload="auto" style={{ opacity: ready ? 1 : 0 }} onPlaying={() => setReady(true)} />}
        </button>)}
      </div>
      <div className="wrap">
        <div className="st-pick" role="group" aria-label="Designs">{sites.looks.map((l, i) => <button type="button" key={l.id} aria-pressed={i === at} onClick={() => go(i)}>{l.name}</button>)}</div>
        <button type="button" className="st-still" onClick={() => setStill(!still)}>{still ? "Play the film" : "Pause the film"}</button>
        <p className="st-say" aria-live="polite">{sites.looks[at].line}</p>
        <p className="note">{sites.note}</p>
      </div>
    </section>
  );
}
