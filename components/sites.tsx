"use client";

import { useEffect, useRef, useState } from "react";
import { sites } from "@/content/site";
import { fx } from "@/lib/sound";

/** A cafe's own website in five designs: one phone, and a film of the real page. Only the film that is shown is fetched. */
export function Sites() {
  const [at, setAt] = useState(0), [near, setNear] = useState(false), [ready, setReady] = useState(false), [still, setStill] = useState(false), phone = useRef<HTMLDivElement>(null), film = useRef<HTMLVideoElement>(null), l = sites.looks[at];
  useEffect(() => { const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { threshold: 0.3 }); io.observe(phone.current!); return () => io.disconnect(); }, []);
  useEffect(() => { const v = film.current; if (!v) return; if (near && !still && !matchMedia("(prefers-reduced-motion: reduce)").matches) void v.play().catch(() => {}); else v.pause(); }, [near, at, still]);
  return (
    <div className="si">
      <div className="words" role="group" aria-label="Designs">{sites.looks.map((x, i) => <button type="button" key={x.id} aria-pressed={i === at} onClick={() => { fx("flip", i); setReady(false); setAt(i); }}>{x.name}</button>)}</div>
      <div className="si-phone" ref={phone}><img key={l.id} src={`/sites/${l.id}.webp`} width={540} height={1108} alt={`A cafe's website in the design ${l.name}`} loading="lazy" decoding="async" />{near && <video key={`${l.id}v`} ref={film} src={`/sites/${l.id}.mp4`} muted loop playsInline preload="auto" aria-hidden="true" style={{ opacity: ready ? 1 : 0 }} onPlaying={() => setReady(true)} />}</div>
      <p className="si-say" aria-live="polite">{l.line} <button type="button" onClick={() => setStill(!still)}>{still ? "Play the film" : "Pause"}</button></p>
      <p className="note">{sites.note}</p>
    </div>
  );
}
