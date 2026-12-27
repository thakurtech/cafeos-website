"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { flushSync } from "react-dom";

const tallScreen = "(max-width: 45rem) and (orientation: portrait)";
const Play = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l13-7.500z" /></svg>;
/** Grows one thing into another, where the browser can. */
function morph(a: HTMLElement | null, b: () => HTMLElement | null, change: () => void) {
  if (!a || !("startViewTransition" in document) || matchMedia("(prefers-reduced-motion: reduce)").matches) return change();
  const root = document.documentElement; a.style.setProperty("view-transition-name", "film"); root.classList.add("growing");
  document.startViewTransition(() => { a.style.removeProperty("view-transition-name"); change(); b()?.style.setProperty("view-transition-name", "film"); }).finished.finally(() => { b()?.style.removeProperty("view-transition-name"); root.classList.remove("growing"); });
}

/** CafeOS in 30 seconds. A silent part plays in the page; a tap opens it full screen with sound. Phones get the tall cut, computers the wide one. */
export function Film() {
  const box = useRef<HTMLDialogElement>(null), v = useRef<HTMLVideoElement>(null), loop = useRef<HTMLVideoElement>(null), card = useRef<HTMLDivElement>(null), from = useRef<HTMLElement | null>(null), pull = useRef<{ y: number; d: number } | null>(null);
  const [cut, setCut] = useState<"wide" | "tall" | null>(null), [open, setOpen] = useState(false), [done, setDone] = useState(false), [going, setGoing] = useState(false), [quiet, setQuiet] = useState(false), [t, setT] = useState(0);
  useEffect(() => { const m = matchMedia(tallScreen), set = () => setCut(m.matches ? "tall" : "wide"); set(); m.addEventListener("change", set); return () => m.removeEventListener("change", set); }, []);
  useEffect(() => {
    const el = loop.current, saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (open || !el || saving || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) void el.play().catch(() => {}); else el.pause(); }, { threshold: 0.3 });
    io.observe(el);
    return () => { io.disconnect(); el.pause(); };
  }, [open, cut]);
  const start = () => { const f = v.current!; f.currentTime = 0; f.muted = false; setQuiet(false); setDone(false); void f.play().catch(() => { f.muted = true; setQuiet(true); void f.play().catch(() => {}); }); };
  const show = (el: HTMLElement) => { if (box.current!.open) return; from.current = el; start(); morph(el, () => v.current, () => { flushSync(() => setOpen(true)); box.current!.showModal(); }); };
  const hide = () => { const d = box.current!; if (!d.open) return; v.current!.pause(); const back = from.current; morph(v.current, () => back, () => { d.close(); d.style.translate = ""; flushSync(() => setOpen(false)); }); };
  const opener = useRef(show); useEffect(() => { opener.current = show; });
  useEffect(() => { const go = (e: Event) => opener.current((e as CustomEvent<HTMLElement>).detail); addEventListener("cafeos:play", go); return () => removeEventListener("cafeos:play", go); }, []);
  const toggle = () => { const f = v.current!; if (f.ended) start(); else if (f.paused) void f.play(); else f.pause(); };
  const swipe = { // pull it down to put it away
    onPointerDown: (e: PointerEvent) => { if (e.pointerType === "touch" && !(e.target as Element).closest("input, a, button")) pull.current = { y: e.clientY, d: 0 }; },
    onPointerMove: (e: PointerEvent) => { const p = pull.current; if (!p) return; p.d = Math.max(0, e.clientY - p.y); box.current!.style.translate = `0 ${p.d}px`; },
    onPointerUp: () => { const p = pull.current; pull.current = null; if (!p) return; if (p.d > 90) hide(); else { box.current!.style.translate = ""; if (p.d < 6) toggle(); } },
    onPointerCancel: () => { pull.current = null; box.current!.style.translate = ""; },
  };
  return (
    <section className="film" id="video" aria-label="CafeOS in 30 seconds">
      <div className="film-box" ref={card} onClick={() => show(card.current!)}>
        <picture><source media={tallScreen} srcSet="/video/launch-tall.jpg" /><img src="/video/launch-wide.jpg" width={1280} height={720} alt="" loading="lazy" /></picture>
        {cut && <video ref={loop} key={cut} className="film-loop" src={`/video/launch-${cut}-loop.mp4`} preload="none" muted loop playsInline aria-hidden="true" tabIndex={-1} />}
        <button type="button"><Play />See it in action</button>
      </div>
      <dialog ref={box} className="show" aria-label="CafeOS in 30 seconds" onCancel={(e) => { e.preventDefault(); hide(); }} {...swipe}>
        <video ref={v} src={cut ? `/video/launch-${cut}.mp4` : undefined} poster={cut ? `/video/launch-${cut}.jpg` : undefined} preload="none" playsInline onClick={(e) => { if ((e.nativeEvent as globalThis.PointerEvent).pointerType !== "touch") toggle(); }} onPlay={() => { setGoing(true); setDone(false); }} onPause={() => setGoing(false)} onEnded={() => setDone(true)} onTimeUpdate={(e) => setT(e.currentTarget.currentTime / (e.currentTarget.duration || 30))}><track kind="captions" src="/video/launch.vtt" srcLang="en" label="English" /></video>
        <button type="button" className="show-x" aria-label="Close" onClick={hide}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        {done && <div className="show-end"><a className="btn" href="/start">Get CafeOS</a><button type="button" className="btn dark" onClick={start}>Play again</button></div>}
        <div className="show-bar">
          <button type="button" aria-label={going ? "Pause" : "Play"} onClick={toggle}>{going ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z" /></svg> : <Play />}</button>
          <input type="range" min={0} max={1} step={0.005} value={t} aria-label="Position in the film" style={{ "--fill": `${t * 100}%` } as CSSProperties} onChange={(e) => { const f = v.current!; f.currentTime = Number(e.target.value) * (f.duration || 30); setT(Number(e.target.value)); }} />
          <button type="button" aria-label={quiet ? "Turn sound on" : "Turn sound off"} onClick={() => { const f = v.current!; f.muted = !f.muted; setQuiet(f.muted); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4.500v-15L8 9z" />{quiet ? <path className="line" d="m16.500 9.500 5 5m0-5-5 5" /> : <path className="line" d="M16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12" />}</svg></button>
        </div>
      </dialog>
    </section>
  );
}

/** In the hero: the film grows out of this button. */
export function SeeIt() {
  return <button type="button" className="btn line" onClick={(e) => dispatchEvent(new CustomEvent("cafeos:play", { detail: e.currentTarget }))}><Play />See it in action</button>;
}
