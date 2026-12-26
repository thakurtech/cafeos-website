"use client";

import { useEffect, useRef, useState } from "react";

/** A few silent seconds play while the film is on screen. The film itself, with sound, waits for a tap. */
export function Film() {
  const v = useRef<HTMLVideoElement>(null), loop = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = loop.current, saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (on || !el || saving || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) void el.play().catch(() => {}); else el.pause(); }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [on]);
  return (
    <section className="film wrap" id="video" aria-label="CafeOS video">
      <video ref={v} poster="/video/ad.jpg" preload="none" playsInline controls={on} width={1280} height={720}>
        <source src="/video/ad.mp4" type="video/mp4" />
        <track kind="captions" src="/video/ad.vtt" srcLang="en" label="English" default />
      </video>
      {!on && <video ref={loop} className="film-loop" src="/video/ad-loop.mp4" poster="/video/ad.jpg" preload="none" muted loop playsInline aria-hidden="true" tabIndex={-1} />}
      {!on && <button type="button" onClick={() => { setOn(true); void v.current?.play(); v.current?.focus(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l13-7.500z" /></svg>Play with sound</button>}
    </section>
  );
}
