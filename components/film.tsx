"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import { sound } from "@/lib/sound";

const tallScreen = "(max-width: 45rem) and (orientation: portrait)";
const Play = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l13-7.500z" /></svg>;

/** CafeOS in 30 seconds, playing inside the page and never in a window. A silent part runs while it is in view; one tap plays all of it with sound. Phones get the tall cut, computers the wide one. */
export function Film() {
  const card = useRef<HTMLDivElement>(null), v = useRef<HTMLVideoElement>(null), loop = useRef<HTMLVideoElement>(null);
  const [cut, setCut] = useState<"wide" | "tall" | null>(null), [begun, setBegun] = useState(false), [done, setDone] = useState(false), [going, setGoing] = useState(false), [quiet, setQuiet] = useState(false), [t, setT] = useState(0);
  useEffect(() => { const m = matchMedia(tallScreen), set = () => setCut(m.matches ? "tall" : "wide"); set(); m.addEventListener("change", set); return () => m.removeEventListener("change", set); }, []);
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) { loop.current?.pause(); v.current?.pause(); } else if (!still && !begun) void loop.current?.play().catch(() => {}); }, { threshold: 0.2 });
    io.observe(card.current!); return () => io.disconnect();
  }, [begun, cut]);
  const start = () => { const f = v.current!; f.currentTime = 0; f.muted = false; loop.current?.pause(); setBegun(true); setQuiet(false); setDone(false); void f.play().catch(() => { f.muted = true; setQuiet(true); void f.play().catch(() => {}); }); };
  const go = useRef(start); useEffect(() => { go.current = start; });
  useEffect(() => { const jump = () => { card.current!.scrollIntoView({ block: "center", behavior: "instant" }); go.current(); }; addEventListener("cafeos:play", jump); return () => removeEventListener("cafeos:play", jump); }, []);
  const toggle = () => { const f = v.current!; if (!begun || f.ended) start(); else if (f.paused) void f.play(); else f.pause(); };
  return (
    <section className="film" id="video" aria-label="CafeOS in 30 seconds">
      <h2>See it in action.</h2>
      <div className="fm" ref={card}>
        <video ref={v} src={cut ? `/video/launch-${cut}.mp4` : undefined} poster={cut ? `/video/launch-${cut}.jpg` : undefined} preload="none" playsInline onClick={toggle} onPlay={() => { sound.hold(true); setGoing(true); setDone(false); }} onPause={() => { sound.hold(false); setGoing(false); }} onEnded={() => setDone(true)} onTimeUpdate={(e) => setT(e.currentTarget.currentTime / (e.currentTarget.duration || 30))}><track kind="captions" src="/video/launch.vtt" srcLang="en" label="English" /></video>
        {!begun && <><video ref={loop} src={cut ? `/video/launch-${cut}-loop.mp4` : undefined} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} poster={cut ? `/video/launch-${cut}.jpg` : undefined} /><button type="button" className="fm-go" onClick={start}><Play />Play with sound</button></>}
        {done && <div className="fm-end"><a className="btn" href="/start">Try it with your cafe</a><button type="button" className="btn dark" onClick={start}>Play again</button></div>}
        {begun && !done && <div className="fm-bar">
          <button type="button" aria-label={going ? "Pause" : "Play"} onClick={toggle}>{going ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z" /></svg> : <Play />}</button>
          <input type="range" min={0} max={1} step={0.005} value={t} aria-label="Position in the film" style={{ "--fill": `${t * 100}%` } as CSSProperties} onChange={(e) => { const f = v.current!; f.currentTime = Number(e.target.value) * (f.duration || 30); setT(Number(e.target.value)); }} />
          <button type="button" aria-label={quiet ? "Turn sound on" : "Turn sound off"} onClick={() => { const f = v.current!; f.muted = !f.muted; setQuiet(f.muted); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4.500v-15L8 9z" />{quiet ? <path className="line" d="m16.500 9.500 5 5m0-5-5 5" /> : <path className="line" d="M16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12" />}</svg></button>
        </div>}
      </div>
    </section>
  );
}

/** In the hero: goes to the film in the page and plays it. */
export function SeeIt() {
  return <button type="button" className="btn line" onClick={() => dispatchEvent(new Event("cafeos:play"))}><Play />See it in action</button>;
}
