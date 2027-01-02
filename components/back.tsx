"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { back } from "@/content/site";
import { rupees } from "@/lib/logic";
import { fx } from "@/lib/sound";
import { Big } from "./big";
import { Rolls } from "./rolls";

const sums = [500, 1000, 2000], people = [["Meher", "Kabir"], ["Aditi", "Maa"], ["Rohan", "Zoya"], ["Isha", "the team"]], tilt = [-9, 6, -4, 11, -7, 8, -12, 5];

/** Money before the visit, and a reason to return: a gift card to sell and a card to stamp. */
export function Back() {
  const [sum, setSum] = useState(1000), [sold, setSold] = useState(0), [n, setN] = useState(0), [gone, setGone] = useState(false), [cups, setCups] = useState(5), card = useRef<HTMLDivElement>(null), wait = useRef(0);
  useEffect(() => () => clearTimeout(wait.current), []);
  const sell = () => { if (gone) return; navigator.vibrate?.(12); fx("whoosh"); setGone(true); setSold((s) => s + sum); wait.current = window.setTimeout(() => { setGone(false); setN((x) => x + 1); fx("sparkle"); }, 620); };
  const stamp = () => { navigator.vibrate?.(14); if (cups >= 8) { setCups(0); return; } fx(cups === 7 ? "sparkle" : "tap"); setCups(cups + 1); card.current?.animate([{ transform: "none" }, { transform: "scale(.965)", offset: 0.25 }, { transform: "none" }], { duration: 220, easing: "ease-out" }); };
  const [from, to] = people[n % people.length];
  return (
    <section className="po po-back" id="gifts" data-say="back" aria-labelledby="t-back">
      <div className="po-say"><Big id="t-back" lines={back.title} /><p>{back.text}</p></div>
      <div className="bk">
        <div className="bk-gift">
          <div className={`bk-card${gone ? " gone" : ""}`} key={n} aria-hidden="true"><b>{rupees(sum)}</b><span>From {from}, for {to}</span><em>Gift card</em></div>
          <div className="bk-sums" role="group" aria-label="Amount">{sums.map((s) => <button type="button" key={s} aria-pressed={s === sum} onClick={() => { fx("tap"); setSum(s); }}>{rupees(s)}</button>)}</div>
          <button type="button" className="bk-sell" onClick={sell}>{back.sell}</button>
          <p className="bk-sold" role="status"><b><Rolls n={sold} /></b> {back.sold}</p>
        </div>
        <div className={`bk-stamps${cups === 8 ? " full" : ""}`} ref={card}>
          <b>{cups === 8 ? back.full : back.stamps}</b>
          <button type="button" aria-label={cups === 8 ? "Start a new card" : `Stamp cup ${cups + 1} of 8`} onClick={stamp}>{tilt.map((r, i) => <i key={i} className={i < cups ? "on" : ""} style={{ "--r": `${r}deg` } as CSSProperties}><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M50.4 18.6a22.5 22.5 0 1 0 0 26.8" /><circle cx="32" cy="32" r="9.5" /></svg></i>)}</button>
          <span>{cups === 8 ? "Tap for a new card" : back.stamp}</span>
        </div>
      </div>
      <p className="po-note">{back.note}</p>
    </section>
  );
}
