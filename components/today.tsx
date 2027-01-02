"use client";

import { useEffect, useRef, useState } from "react";
import { dishes, today } from "@/content/site";
import { rupees } from "@/lib/logic";
import { fx } from "@/lib/sound";
import { Big } from "./big";
import { Rolls } from "./rolls";

type At = "free" | "new" | "cook" | "ready" | "eat" | "pay";
const says: Record<At, string> = { free: "Free", new: "New", cook: "Cooking", ready: "Ready", eat: "Eating", pay: "" }, after: Record<At, At> = { free: "new", new: "cook", cook: "ready", ready: "eat", eat: "pay", pay: "free" }, acts: Partial<Record<At, string>> = { new: "Start cooking", cook: "It is ready", ready: "Handed over" }, asks: Record<At, string> = { free: "Nobody here", new: "Just ordered", cook: "In the kitchen", ready: "Ready to take out", eat: "Enjoying it", pay: "Asked for the bill" };
const had: string[][] = [["cold", "bun"], ["bun", "cold", "sandwich"], ["cappuccino", "banana"], ["cappuccino", "toast"], ["toast", "filter"], ["cold"], ["chai", "sandwich"], ["toast", "chai", "bun"]], of = (id: string) => dishes.find((d) => d.id === id)!, bill = (t: number) => Math.round(had[t].reduce((a, id) => a + of(id).price, 0) * 1.05);
const DAY = [0, 420, 980, 1490, 2210, 3480, 4560, 5230, 5790], WAS = [0, 260, 610, 900, 1320, 1980, 2540, 2880, 3085, 3620, 4380, 5350, 6390, 7210, 7780, 7997], X = (h: number) => (h / 15) * 390, Y = (v: number) => 98 - (v / 9400) * 90;
const curve = (p: number[][]) => p.reduce((d, [x, y], i) => { if (!i) return `M${x} ${y}`; const m = (p[i - 1][0] + x) / 2; return `${d}C${m} ${p[i - 1][1]} ${m} ${y} ${x} ${y}`; }, "");
const order = [4, 0, 6, 2, 4, 0, 3, 6, 7, 5, 4, 2, 0, 7];

/** What the owner sees, and it works: tables change by themselves, a tap opens one, and the day goes up when its bill is paid. */
export function Today() {
  const [at, setAt] = useState<At[]>(["cook", "pay", "free", "eat", "new", "free", "new", "free"]), [sold, setSold] = useState(5883), [open, setOpen] = useState<number | null>(null), [said, setSaid] = useState(""), box = useRef<HTMLElement>(null), n = useRef(0), idle = useRef(0), quiet = useRef(0);
  const tell = (t: string) => { clearTimeout(quiet.current); setSaid(t); quiet.current = window.setTimeout(() => setSaid(""), 2600); };
  const move = (t: number, how?: string) => { const now = at[t]; if (now === "pay" || (now === "eat" && how)) { setSold((s) => s + bill(t)); tell(`Table ${t + 1} paid ${rupees(bill(t))}${how ? ` ${how}` : " by UPI"}`); fx("print"); setAt((a) => a.map((x, j) => (j === t ? "free" : x))); } else setAt((a) => a.map((x, j) => (j === t ? after[x] : x))); };
  const tick = useRef(() => {}); useEffect(() => { tick.current = () => { if (open !== null || performance.now() < idle.current) return; move(order[n.current++ % order.length]); }; });
  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; let seen = false; const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.5 }); io.observe(box.current!.querySelector(".ph")!); const t = setInterval(() => { if (seen && !document.hidden) tick.current(); }, 1900); return () => { io.disconnect(); clearInterval(t); clearTimeout(quiet.current); }; }, []);
  const act = (f: () => void) => () => { idle.current = performance.now() + 3500; navigator.vibrate?.(8); f(); setOpen(null); };
  const now = [X(8.15), Y(sold)], line = curve([...DAY.map((v, i) => [X(i), Y(v)]), now]), o = open === null ? null : at[open];
  return (
    <section className="po po-today" id="features" data-say="today" ref={box} aria-labelledby="t-today">
      <div className="po-say"><Big id="t-today" lines={today.title} /><p>{today.text}</p></div>
      <div className="ph" role="group" aria-label="Today, in the cafe's app">
        <div className="tp">
          <div className="tp-sky"><p className="tp-top"><b>Your cafe</b></p><p className="tp-sum"><Rolls n={sold} /></p><p className="tp-more"><Rolls n={sold - 3110} /> more than yesterday by now</p>
            <svg viewBox="0 0 390 132" preserveAspectRatio="none" aria-hidden="true"><path d={`${line}L${now[0]} 132L0 132Z`} className="a" /><path d={curve(WAS.map((v, i) => [X(i), Y(v)]))} className="w" /><path d={line} className="l" /></svg><i className="tp-dot" style={{ left: `${(now[0] / 390) * 100}%`, top: `calc(${(now[1] / 132) * 100}% * 1)` }} /></div>
          <div className="tp-room"><p><b>Your tables</b><span>{at.filter((a) => a !== "free").length} of 8 busy</span></p>
            <div>{at.map((a, t) => <button type="button" key={t} className={a} data-round={[0, 1, 5].includes(t) || undefined} aria-label={`Table ${t + 1}, ${a === "pay" ? `wants to pay ${rupees(bill(t))}` : says[a]}`} onClick={() => { navigator.vibrate?.(8); fx("tap"); setOpen(t); }}><b>{t + 1}</b><span key={a}>{a === "pay" ? rupees(bill(t)) : says[a]}</span></button>)}</div></div>
          {said && open === null && <p className="tp-said" role="status">{said}</p>}
          {open !== null && o && <div className="tp-sheet" role="dialog" aria-label={`Table ${open + 1}`}>
            <button type="button" className="tp-shut" aria-label="Close" onClick={() => setOpen(null)} />
            <div className={`tp-card ${o}`}><div className="tp-head"><b>Table {open + 1}</b><span>{asks[o]}</span>{o !== "free" && <i>{had[open].map((id) => <img key={id} className={of(id).tall ? "tall" : ""} src={`/cut/${id}.webp`} alt="" />)}</i>}</div>
              <div className="tp-do">{o === "free" ? <p>Tap a table with a colour.</p> : <><p><span>With GST</span><b>{rupees(bill(open))}</b></p>{acts[o] ? <button type="button" onClick={act(() => move(open))}>{acts[o]}</button> : <div>{[["Cash", "in cash"], ["UPI", "by UPI"], ["Card", "by card"]].map(([k, how]) => <button type="button" key={k} onClick={act(() => move(open, how))}>{k}</button>)}</div>}</>}</div></div>
          </div>}
        </div>
      </div>
      <p className="po-note">A sample cafe. Tap any table.</p>
    </section>
  );
}
