"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

const tallScreen = "(max-width: 45rem) and (orientation: portrait)";
/** The CafeOS ad. Phones get the tall cut, computers the wide one. A silent part plays while it is on screen; the ad itself, with sound, waits for a tap. */
export function Film() {
  const v = useRef<HTMLVideoElement>(null), loop = useRef<HTMLVideoElement>(null), [on, setOn] = useState(false), [cut, setCut] = useState<"wide" | "tall" | null>(null);
  useEffect(() => { const m = matchMedia(tallScreen), set = () => setCut(m.matches ? "tall" : "wide"); set(); m.addEventListener("change", set); return () => m.removeEventListener("change", set); }, []);
  useEffect(() => {
    const el = loop.current, saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (on || !el || saving || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) void el.play().catch(() => {}); else el.pause(); }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [on, cut]);
  const play = () => { flushSync(() => setOn(true)); void v.current?.play().catch(() => {}); v.current?.focus(); };
  useEffect(() => { const go = () => play(); addEventListener("cafeos:play", go); return () => removeEventListener("cafeos:play", go); }, []);
  return (
    <section className="film" id="video" aria-label="CafeOS in 30 seconds">
      <div className="film-box">
        <picture><source media={tallScreen} srcSet="/video/launch-tall.jpg" /><img src="/video/launch-wide.jpg" width={1280} height={720} alt="" loading="lazy" /></picture>
        {on && cut ? <video ref={v} key={cut} playsInline controls src={`/video/launch-${cut}.mp4`}><track kind="captions" src="/video/launch.vtt" srcLang="en" label="English" /></video>
          : cut && <video ref={loop} key={`${cut}-loop`} className="film-loop" src={`/video/launch-${cut}-loop.mp4`} preload="none" muted loop playsInline aria-hidden="true" tabIndex={-1} />}
        {!on && <button type="button" onClick={play}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l13-7.500z" /></svg>Play with sound</button>}
      </div>
    </section>
  );
}

/** In the hero: goes to the ad and starts it. */
export function WatchFilm() {
  return <a className="btn line" href="#video" onClick={() => dispatchEvent(new Event("cafeos:play"))}><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M7 4.500v15l13-7.500z" /></svg>See it in action</a>;
}
