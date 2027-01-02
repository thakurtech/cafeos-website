"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { dishes, order } from "@/content/site";
import { rupees } from "@/lib/logic";
import { fx } from "@/lib/sound";
import { Big } from "./big";
import { Rolls } from "./rolls";

const shelf = ["cold", "cappuccino", "bun", "toast", "chai"].map((id) => dishes.find((d) => d.id === id)!), calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches, still = (ms: number) => new Promise((r) => setTimeout(r, ms));
const withGst = (n: number) => Math.round(n * 1.05);

/** The first poster. A dish jumps from the counter onto Ordered, Cooked and Paid. The letters give way where it lands, the slip prints and the day goes up. It runs by itself until someone taps. */
export function OrderLine() {
  const box = useRef<HTMLElement>(null), fly = useRef<HTMLSpanElement>(null), turn = useRef(0), busy = useRef(false), tapped = useRef(0), next = useRef(0);
  const [at, setAt] = useState(-2), [dish, setDish] = useState<number | null>(null), [sold, setSold] = useState(5883), [done, setDone] = useState(false);

  /** Where the dish stands on word k: near its end, its foot on the line. */
  const spot = (k: number, tall?: boolean) => { const b = box.current!.getBoundingClientRect(), w = box.current!.querySelectorAll(".big-l")[k] as HTMLElement, last = w.lastElementChild!.getBoundingClientRect(), r = w.getBoundingClientRect(), s = fly.current!.offsetWidth; const from = [0.66, 0.08, 1][k], x = k === 2 ? Math.min(last.right - b.left - s * 0.35, b.width - s * 1.02) : r.left - b.left + (last.right - r.left) * from; return { x, y: r.bottom - b.top - fly.current!.offsetHeight + (tall ? 0 : s * 0.06) }; };
  const hop = async (a: { x: number; y: number }, z: { x: number; y: number }, ms: number) => {
    const el = fly.current!, up = el.firstElementChild as HTMLElement, img = up.firstElementChild as HTMLElement, top = Math.min(a.y, z.y) - 46, side = z.x > a.x ? 1 : -1;
    el.animate([{ transform: `translateX(${a.x}px)` }, { transform: `translateX(${z.x}px)` }], { duration: ms, easing: "cubic-bezier(.35,.1,.65,.9)", fill: "both" });
    img.animate([{ transform: "scale(1.1,.88)" }, { transform: `rotate(${side * 13}deg) scale(.95,1.08)`, offset: 0.45 }, { transform: "none" }], { duration: ms, easing: "ease-in-out" });
    await up.animate([{ transform: `translateY(${a.y}px)`, easing: "cubic-bezier(.1,.7,.4,1)" }, { transform: `translateY(${top}px)`, offset: 0.48, easing: "cubic-bezier(.6,0,.9,.4)" }, { transform: `translateY(${z.y}px)` }], { duration: ms, fill: "both" }).finished;
    img.animate([{ transform: "scale(1.16,.82)" }, { transform: "scale(.95,1.06)" }, { transform: "none" }], { duration: 300, easing: "ease-out" });
  };
  /** The letters give way, from the one it landed on outwards. */
  const land = (k: number, x: number) => {
    const b = box.current!.getBoundingClientRect(), all = [...box.current!.querySelectorAll(".big-l")[k].children] as HTMLElement[], mid = x + fly.current!.offsetWidth / 2 + b.left, from = all.reduce((best, l, i) => { const r = l.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); return d < best.d ? { i, d } : best; }, { i: 0, d: 1e9 }).i;
    all.forEach((l, i) => { const d = Math.abs(i - from); l.animate([{ transform: "none" }, { transform: `translateY(${Math.max(2, 9 - d * 1.6)}%) scaleY(${1 - Math.max(0.02, 0.1 - d * 0.02)})`, offset: 0.25 }, { transform: `translateY(-${Math.max(2, 7 - d)}%)`, offset: 0.6 }, { transform: "none" }], { duration: 460, delay: d * 38, easing: "ease-out" }); });
  };
  const run = async (i: number) => {
    if (busy.current) return; busy.current = true; const me = ++turn.current, d = shelf[i], go = () => turn.current === me && box.current; navigator.vibrate?.(8); fx("tap");
    setDish(i); setAt(-1); await still(20); if (!go()) return;
    const from = box.current!.querySelectorAll<HTMLElement>(".sh-dish")[i].getBoundingClientRect(), b = box.current!.getBoundingClientRect(), s = fly.current!; let here = { x: from.left - b.left + (from.width - s.offsetWidth) / 2, y: from.bottom - b.top - s.offsetHeight };
    const quiet = calm(); s.style.opacity = "1";
    for (const k of [0, 1, 2]) {
      const to = spot(k, d.tall); if (quiet) { (s as HTMLElement).style.transform = `translateX(${to.x}px)`; (s.firstElementChild as HTMLElement).style.transform = `translateY(${to.y}px)`; } else await hop(here, to, k ? 520 : 680); if (!go()) return;
      here = to; setAt(k); fx(k === 2 ? "print" : k ? "bell" : "note", k * 2); if (!quiet) land(k, to.x); if (k === 2) setSold((n) => n + withGst(d.price)); await still(k === 2 ? 2100 : 1150); if (!go()) return;
    }
    s.style.opacity = "0"; setAt(-2); setDish(null); setDone(true); busy.current = false;
  };
  const go = useRef(run); useEffect(() => { go.current = run; });
  useEffect(() => { // it plays by itself while it is in view and nobody has touched it for a while
    if (calm()) return; let seen = false; const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.6 }); io.observe(box.current!);
    const t = setInterval(() => { if (!seen || busy.current || document.hidden || performance.now() - tapped.current < 11000) return; const phone = innerWidth < 960 ? 4 : 5; void go.current(next.current++ % phone); }, 1500); tapped.current = performance.now() - 9200;
    return () => { io.disconnect(); clearInterval(t); turn.current++; busy.current = false; };
  }, []);
  const d = dish === null ? null : shelf[dish];
  return (
    <section className={`po po-order at${at}`} data-say="order" ref={box} aria-labelledby="t-order">
      <Big as="h1" id="t-order" lines={order.words} />
      <span className="fly" ref={fly} aria-hidden="true"><span><img src={`/cut/${(d ?? shelf[0]).id}.webp`} alt="" draggable={false} /></span></span>
      {at === 2 && d && <span className="slip" aria-hidden="true"><b>{rupees(withGst(d.price))}</b>{order.slip}</span>}
      <div className="or-say"><p><b>{order.what}</b></p><p aria-live="polite">{at >= 0 ? order.says[at] : done ? order.done : order.ask}</p></div>
      <div className="sh">
        {shelf.map((x, i) => <button type="button" key={x.id} className="sh-dish" aria-label={`Order ${x.name}, ${rupees(x.price)}`} data-out={dish === i || undefined} style={{ "--h": x.tall ? 1.5 : 1 } as CSSProperties} onClick={() => { tapped.current = performance.now(); if (busy.current) { turn.current++; busy.current = false; } void run(i); }}><img src={`/cut/${x.id}.webp`} alt="" draggable={false} /><b>{rupees(x.price)}</b></button>)}
      </div>
      <p className="or-day"><span>{order.day}</span><b><Rolls n={sold} /></b></p>
    </section>
  );
}
