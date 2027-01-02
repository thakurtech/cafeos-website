"use client";

import { useEffect, useRef, useState } from "react";
import { film } from "@/content/site";
import { sound } from "@/lib/sound";

const Play = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.800v14.400l11.500-7.200z" /></svg>;

/** The real app in half a minute, playing inside the page and never in a window. A silent part runs while it is in view; a tap plays all of it with sound. Anna and the music are quiet while it does. */
export function Film() {
  const box = useRef<HTMLDivElement>(null), v = useRef<HTMLVideoElement>(null), loop = useRef<HTMLVideoElement>(null), [near, setNear] = useState(false), [begun, setBegun] = useState(false), [going, setGoing] = useState(false), [done, setDone] = useState(false), [quiet, setQuiet] = useState(false), [t, setT] = useState(0);
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) { loop.current?.pause(); v.current?.pause(); } else { if (!still) setNear(true); void loop.current?.play().catch(() => {}); } }, { threshold: 0.25 }); io.observe(box.current!); return () => { io.disconnect(); sound.hold(false); };
  }, []);
  const start = () => { const f = v.current!; f.currentTime = 0; f.muted = false; setBegun(true); setQuiet(false); setDone(false); void f.play().catch(() => { f.muted = true; setQuiet(true); void f.play().catch(() => {}); }); };
  const toggle = () => { const f = v.current!; if (!begun || f.ended) start(); else if (f.paused) void f.play(); else f.pause(); };
  return (
    <div className="fm"><div className="fm-pic" ref={box}>
      <video ref={v} src="/video/cafe.mp4" poster="/video/cafe.webp" preload="none" playsInline onClick={toggle} onPlay={() => { sound.hold(true); setGoing(true); setDone(false); }} onPause={() => { sound.hold(false); setGoing(false); }} onEnded={() => setDone(true)} onTimeUpdate={(e) => setT(e.currentTarget.currentTime / (e.currentTarget.duration || 30))}><track kind="captions" src="/video/cafe.vtt" srcLang="en" label="English" /></video>
      {!begun && <>{near && <video ref={loop} className="fm-loop" src="/video/cafe-loop.mp4" poster="/video/cafe.webp" muted loop autoPlay playsInline aria-hidden="true" tabIndex={-1} />}<button type="button" className="fm-go" onClick={start}><i className="plus"><Play /></i><span className="tent">{film.play}</span></button></>}
      {done && <a className="fm-to" href="/start" aria-label="See it with your cafe" />}{/* lies exactly on the button in the film's last picture */}</div>
      <div className="fm-bar">
        <button type="button" aria-label={going ? "Pause" : done ? "Play again" : "Play"} onClick={toggle}>{going ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z" /></svg> : <Play />}</button>
        <input type="range" min={0} max={1} step={0.005} value={t} aria-label="Position in the film" onChange={(e) => { const f = v.current!, to = Number(e.target.value); f.currentTime = to * (f.duration || 30); setT(to); }} />
        <button type="button" aria-label={quiet ? "Turn sound on" : "Turn sound off"} onClick={() => { const f = v.current!; f.muted = !f.muted; setQuiet(f.muted); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4.500v-15L8 9z" /><path className="w" d={quiet ? "m16.500 9.500 5 5m0-5-5 5" : "M16.500 9a4.200 4.200 0 0 1 0 6M19 6.500a7.800 7.800 0 0 1 0 11"} /></svg></button>
      </div>
    </div>
  );
}
