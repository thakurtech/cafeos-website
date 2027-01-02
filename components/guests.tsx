"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { dishes, guests } from "@/content/site";
import { rupees } from "@/lib/logic";
import { fx } from "@/lib/sound";
import { Big } from "./big";

const light = ["#f7b196", "#f6b03c"], steps = [{ lines: ["In the", "kitchen."], say: "They saw it at once.", ground: "#14392d", ink: "#fff" }, { lines: ["On its", "way."], say: "Coming to table 4.", ground: "#f6b03c", ink: "#141a17" }, { lines: ["Enjoy."], say: "Your first stamp is in.", ground: "#d2400d", ink: "#fff" }];
const Plus = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16" /></svg>, Turn = ({ back }: { back?: boolean }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={back ? "M15 4 7 12l8 8" : "m9 4 8 8-8 8"} /></svg>;

type Dish = (typeof dishes)[number];
/** The guest's menu, and it works: swipe, add, order. It turns by itself until someone touches it. `onDish` hears which dish is showing. */
export function GuestPhone({ cafe = "Your cafe", className = "", onDish }: { cafe?: string; className?: string; onDish?: (d: Dish) => void }) {
  const [i, setI] = useState(0), [turn, setTurn] = useState(0), [way, setWay] = useState("right"), [bag, setBag] = useState<Record<string, number>>({}), [step, setStep] = useState(-1), box = useRef<HTMLDivElement>(null), pic = useRef<HTMLDivElement>(null), rail = useRef<HTMLDivElement>(null), x0 = useRef<number | null>(null), touched = useRef(0);
  const to = (n: number, w?: string) => { const j = (n + dishes.length) % dishes.length; if (pic.current) pic.current.style.transform = ""; if (j === i) return; setWay(w ?? (j > i ? "right" : "left")); setI(j); setTurn(turn + 1); };
  const next = useRef(() => {}); useEffect(() => { next.current = () => { if (step < 0 && !Object.keys(bag).length) to(i + 1, "right"); }; });
  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; let seen = false; const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.55 }); io.observe(box.current!); const t = setInterval(() => { if (seen && !document.hidden && performance.now() - touched.current > 9000) next.current(); }, 2700); return () => { io.disconnect(); clearInterval(t); }; }, []);
  const tell = useRef(onDish); useEffect(() => { tell.current = onDish; }); useEffect(() => { tell.current?.(dishes[i]); }, [i]);
  useEffect(() => { const r = rail.current, b = r?.children[i] as HTMLElement | undefined; if (r && b) r.scrollTo({ left: b.offsetLeft - r.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" }); }, [i]);
  useEffect(() => { if (step < 0) return; const t = setTimeout(() => { if (step < 2) { setStep(step + 1); fx("note", step + 2); } else { setStep(-1); setBag({}); } }, step < 2 ? 2100 : 3400); return () => clearTimeout(t); }, [step]);
  const add = (id: string) => { touched.current = performance.now(); navigator.vibrate?.(8); fx("tap"); setBag({ ...bag, [id]: (bag[id] ?? 0) + 1 }); pic.current?.animate([{ transform: "none" }, { transform: "translateY(-7%) rotate(-6deg) scale(1.06)", offset: 0.4 }, { transform: "none" }], { duration: 340, easing: "ease-out" }); };
  const swipe = {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => { touched.current = performance.now(); if (!(e.target as Element).closest("button")) { x0.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); } },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => { if (x0.current === null) return; const d = e.clientX - x0.current; pic.current!.style.transform = `translateX(${d}px) rotate(${d / 30}deg)`; },
    onPointerUp: (e: PointerEvent<HTMLDivElement>) => { if (x0.current === null) return; const d = e.clientX - x0.current; x0.current = null; if (Math.abs(d) > 34) { fx("whoosh"); to(i + (d < 0 ? 1 : -1), d < 0 ? "right" : "left"); } else pic.current!.style.transform = ""; },
    onPointerCancel: () => { x0.current = null; if (pic.current) pic.current.style.transform = ""; },
  };
  const d = dishes[i], n = Object.values(bag).reduce((a, x) => a + x, 0), total = Math.round(dishes.reduce((a, x) => a + x.price * (bag[x.id] ?? 0), 0) * 1.05), s = step >= 0 ? steps[step] : null, odd = turn % 2;
  return (
    <div className={`ph ${className}`} ref={box} role="group" aria-label="The menu on a guest's phone">
      <div className="gp" style={{ background: d.ground, color: d.ink, "--head": d.word } as CSSProperties} {...swipe}>
        <p className="gp-top"><b>{cafe}</b><span>Table 4</span></p>
        <Big as="p" className={`gp-name ${d.lines.length > 1 || d.tall ? "" : "one"} in${odd}`} lines={d.lines} />
        <div className={`gp-pic${d.tall ? " tall" : ""}`} ref={pic} aria-hidden="true"><img key={turn} className={`from-${way}`} src={`/cut/${d.id}.webp`} alt="" draggable={false} /></div>
        <button type="button" className="gp-turn" aria-label="The dish before" onClick={() => { touched.current = performance.now(); to(i - 1, "left"); }}><Turn back /></button>
        <button type="button" className="gp-turn on" aria-label="The next dish" onClick={() => { touched.current = performance.now(); to(i + 1, "right"); }}><Turn /></button>
        <div className="gp-foot" aria-live="polite"><p><b>{rupees(d.price)}</b><strong>{d.name}</strong><span>{d.about}</span></p><button type="button" className="gp-add" aria-label={`Add ${d.name}`} onClick={() => add(d.id)}>{bag[d.id] ? <b key={bag[d.id]}>{bag[d.id]}</b> : <Plus />}</button></div>
      </div>
      <div className="gp-dock">
        <div className="gp-rail" ref={rail}>{dishes.map((x, j) => <button type="button" key={x.id} aria-label={x.name} aria-pressed={j === i} onClick={() => { touched.current = performance.now(); to(j); }}><img src={`/cut/${x.id}.webp`} alt="" loading="lazy" draggable={false} />{bag[x.id] ? <i>{bag[x.id]}</i> : null}</button>)}</div>
        <button type="button" className="gp-send" disabled={!n} onClick={() => { touched.current = performance.now(); navigator.vibrate?.(12); fx("sweep"); setStep(0); }}><span>{n ? "Send to the kitchen" : "Tap the plus"}</span><b>{n ? rupees(total) : ""}</b></button>
      </div>
      {s && <div className="gp-sent" style={{ background: s.ground, color: s.ink, "--head": s.ink } as CSSProperties} role="status"><Big as="p" lines={s.lines} /><p>{s.say}</p><div className="gp-way" style={{ "--at": step } as CSSProperties}><span>{Object.keys(bag).slice(0, 3).map((id) => <img key={id} src={`/cut/${id}.webp`} alt="" />)}</span><i /></div></div>}
    </div>
  );
}

/** What guests see after the scan. The whole poster takes the colours of the dish. */
export function Guests() {
  const [d, setD] = useState<Dish>(dishes[0]);
  return (
    <section className="po po-guests" id="guests" data-say="guests" aria-labelledby="t-guests" style={{ "--g": d.wall, "--t": light.includes(d.wall) ? "#141a17" : "#fff", "--head": d.head } as CSSProperties}>
      <div className="po-say"><Big id="t-guests" lines={guests.title} /><p>{guests.text}</p></div>
      <GuestPhone onDish={setD} />
      <p className="po-note">{guests.note}</p>
    </section>
  );
}
