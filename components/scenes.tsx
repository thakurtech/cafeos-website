"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { dishes, stops } from "@/content/site";
import { rupees } from "@/lib/logic";
import { fx } from "@/lib/sound";

const cut = (p: string) => `/demo/cut/${p}.webp`, calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export type Dish = (typeof dishes)[number];
const Plus = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>;
/** A number that rolls up to its new value, and always lands on it. */
function Rolls({ to }: { to: number }) {
  const [v, setV] = useState(to), from = useRef(to);
  useEffect(() => { const a = from.current; from.current = to; if (a === to || calm()) return setV(to); let id = 0; const t0 = performance.now(), step = (t: number) => { const k = Math.min(1, (t - t0) / 700); setV(Math.round(a + (to - a) * (1 - (1 - k) ** 3))); if (k < 1) id = requestAnimationFrame(step); }; id = requestAnimationFrame(step); return () => cancelAnimationFrame(id); }, [to]);
  return <>{rupees(v)}</>;
}

/** The dishes, one at a time on the table, the way a guest sees them in the app. A finger moves along, the plus takes one. */
export function Table({ n, add, children }: { n: number[]; add: (i: number) => void; children: ReactNode }) {
  const [at, setAt] = useState(0), strip = useRef<HTMLDivElement>(null);
  const go = (i: number) => { const s = strip.current, e = s?.children[i] as HTMLElement | undefined; if (!s || !e) return; s.scrollTo({ left: i * e.offsetWidth, behavior: calm() ? "instant" : "smooth" }); setAt(i); };
  const slid = () => { const s = strip.current, w = (s?.children[0] as HTMLElement | undefined)?.offsetWidth; if (!s || !w) return; const i = Math.max(0, Math.min(dishes.length - 1, Math.round(s.scrollLeft / w))); if (i !== at) { setAt(i); fx("note", i); } };
  const d = dishes[at];
  return (
    <div className="ta">
      <div className="ta-strip" ref={strip} onScroll={slid} role="group" aria-label="Dishes, one at a time" tabIndex={0} onKeyDown={(e) => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by && dishes[at + by]) { e.preventDefault(); go(at + by); } }}>
        {dishes.map((x, i) => <figure key={x.photo} className={i === at ? "on" : undefined}><img src={cut(x.photo)} alt={x.name} loading={i ? "lazy" : undefined} decoding="async" draggable={false} /></figure>)}
      </div>
      <div className="ta-on"><p className="tent" key={d.photo}><b>{rupees(d.price)}</b><small>{d.name}</small></p><button type="button" className="plus" aria-label={`Add ${d.name}${n[at] ? `, ${n[at]} in the order` : ""}`} onClick={() => { fx("tap"); navigator.vibrate?.(8); add(at); }}><Plus />{n[at] > 0 && <i key={n[at]}>{n[at]}</i>}</button></div>
      <div className="ta-film" role="group" aria-label="All the dishes">{dishes.map((x, i) => <button type="button" key={x.photo} aria-current={i === at ? "true" : undefined} aria-label={x.name} onClick={() => go(i)}><img src={cut(x.photo)} alt="" loading="lazy" decoding="async" draggable={false} />{n[i] > 0 && <i>{n[i]}</i>}</button>)}</div>
      {children}
    </div>
  );
}

const TAKEN = 12815, BILLS = 46, YESTERDAY = 7660;
/**
 * One order on its way through the cafe: from the table to the kitchen, into the bank, and on to the evening. Each place is a photo that fills the screen and slides over
 * the one before. What the visitor picks at the table is what the kitchen cooks and what gets paid. Nothing has to be tapped: with no order of their own there is one already.
 */
export function Order() {
  const [n, setN] = useState<number[]>(dishes.map(() => 0)), [cook, setCook] = useState<"new" | "making" | "ready">("new"), [paid, setPaid] = useState(false), [booked, setBooked] = useState(false), [stamped, setStamped] = useState(false), box = useRef<HTMLDivElement>(null);
  const count = n.reduce((a, b) => a + b, 0), mine = count ? dishes.flatMap((d, i) => (n[i] ? [{ ...d, qty: n[i] }] : [])) : [{ ...dishes[0], qty: 1 }, { ...dishes[4], qty: 1 }], total = Math.round(mine.reduce((s, d) => s + d.price * d.qty, 0) * 1.05);
  const add = (i: number) => { setN((x) => x.map((v, j) => (i === j ? Math.min(9, v + 1) : v))); setCook("new"); setPaid(false); };
  const go = (i: number) => { const b = box.current!; scrollTo({ top: b.getBoundingClientRect().top + scrollY + (b.offsetHeight / stops.length) * i, behavior: calm() ? "instant" : "smooth" }); };
  const stop = (i: number, room: string, inside: ReactNode) => { const s = stops[i]; return <section className={`st st-${s.id}`} key={s.id} aria-labelledby={`t-${s.id}`}><div className={`room ${room}`} aria-hidden="true" /><header><h2 id={`t-${s.id}`}>{s.title}</h2><p>{s.text}</p></header>{inside}</section>; };
  return (
    <div className="order" ref={box} id="order">
      {stops.map((s, i) => <i key={s.id} className="st-mark" data-say={s.id} style={{ "--i": i } as CSSProperties} aria-hidden="true" />)}
      {stop(0, "seat", <Table n={n} add={add}><p className="slip">{count ? <><span><small>{count} {count === 1 ? "thing" : "things"}</small><b><Rolls to={total} /></b></span><button type="button" className="btn" onClick={() => { fx("whoosh"); go(1); }}>Send it</button></> : <span><b>Table 4</b><small>Swipe, then tap the plus</small></span>}</p></Table>)}
      {stop(1, "wall", <div className="ki">
        <div className="ki-rail"><article className={`ticket${cook === "making" ? " on" : ""}${cook === "ready" ? " gone" : ""}`}><header><b>33</b><span><strong>Table 4</strong><small>now</small></span></header><ul>{mine.slice(0, 4).map((d) => <li key={d.photo}><b>{d.qty}</b>{d.name}</li>)}</ul><button type="button" className={cook === "making" ? "btn go" : "btn"} disabled={cook === "ready"} onClick={() => { fx(cook === "new" ? "tap" : "bell"); setCook(cook === "new" ? "making" : "ready"); }}>{cook === "making" ? "Ready" : "Start"}</button></article>
          <article className="ticket" aria-hidden="true"><header><b>34</b><span><strong>Takeaway</strong><small>1 min</small></span></header><ul><li><b>2</b>Filter coffee</li><li><b>1</b>Banana bread</li></ul><i className="btn">Start</i></article></div>
        <div className="ki-pass" role="status">{cook === "ready" ? <div className="out"><span>{mine.slice(0, 3).map((d) => <img key={d.photo} src={cut(d.photo)} alt="" />)}</span><p><b>33</b><span>Table 4, ready</span></p></div> : <p>Nothing is ready yet</p>}</div>
      </div>)}
      {stop(2, "counter", <div className="to">
        <p className="to-taken"><small>Taken today</small><b><Rolls to={TAKEN + (paid ? total : 0)} /></b><span>{BILLS + (paid ? 1 : 0)} bills, {rupees(TAKEN + (paid ? total : 0) - YESTERDAY)} more than yesterday by now</span></p>
        <svg className="to-line" viewBox="0 0 390 120" preserveAspectRatio="none" aria-hidden="true"><path d={`M-4 98C30 96 44 90 66 78S104 44 128 50s34 34 58 30 40-52 66-58 44 26 62 18 20-20 ${paid ? "34-40" : "28-26"}`} vectorEffect="non-scaling-stroke" /></svg>
        <div className="pile">{paid && booked ? <p className="tag"><b>All clear</b><small>Nothing waits for you.</small></p> : <>{[!booked && <article className="paper" key="book" data-at={paid ? 0 : 1}><h3>A table for six, 7:30 pm</h3><p>Meera asks for tonight. You have two big tables free.</p><div className="row"><button type="button" className="btn" tabIndex={paid ? undefined : -1} onClick={() => { fx("note", 4); setBooked(true); }}>Say yes</button><button type="button" className="btn line" tabIndex={paid ? undefined : -1} onClick={() => setBooked(true)}>Say no</button></div></article>, !paid && <article className="paper" key="paid" data-at={0}><h3>Table 4 says it&rsquo;s paid</h3><p>{rupees(total)} by UPI. Is it in your account?</p><div className="row"><button type="button" className="btn" onClick={() => { fx("sparkle"); navigator.vibrate?.(12); setPaid(true); }}>It&rsquo;s here</button><span className="btn line" aria-hidden="true">Not yet</span></div></article>]}</>}</div>
      </div>)}
      {stop(3, "home", <div className="ho">
        <article className={`paper stamps${stamped ? " full" : ""}`}><h3>{stamped ? "Full. The next one is free." : "One more, and one is free"}</h3><p>Stamps at Kesar Lane, on Riya&rsquo;s phone</p><ol>{["cappuccino", "cold", "chai", "cappuccino", "toast", "cold", "bun"].map((p, i) => <li key={i}><img src={cut(p)} alt="" loading="lazy" decoding="async" /></li>)}<li><button type="button" aria-label={stamped ? "Stamped" : "Give the last stamp"} disabled={stamped} onClick={() => { fx("sparkle"); navigator.vibrate?.([10, 40, 20]); setStamped(true); }}>{stamped ? <img src={cut("cappuccino")} alt="" /> : "8"}</button></li></ol></article>
        <article className="paper gift"><h3>A gift from Neha</h3><p>₹500, for anything on the menu</p></article>
      </div>)}
      {stop(4, "late", <div className="ni" role="img" aria-label="A printed slip: Kesar Lane, Saturday. Eleven cold coffees, the best seller. The busiest hour started at five. 27 bills."><div><i /><img src="/room/slip.webp" width={720} height={1566} alt="" loading="lazy" /><b /></div></div>)}
    </div>
  );
}
