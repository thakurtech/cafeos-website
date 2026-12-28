"use client";

import { Component, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { plans } from "@/content/site";
import { first, parts, places, sums, type Kind, type Want } from "@/content/tour";
import { kept, rupees } from "@/lib/logic";
import type { Bubble, Mini, Spot, Toy } from "@/lib/mini";
import { fx } from "@/lib/sound";
import { paints, type Cafe } from "@/lib/tour";
import { Icon, type IconName } from "./icon";

/* The small cafe with the visitor's name on it (lib/mini), and what lies on top of it: pins, orders, tonight's takings and the savings sliders. */

export type Scene = "sign" | "night" | "map" | "spot" | "sums" | "off";
/** 6:50 to 8:40 in the evening, the hour the rest of the demo stands still at. */
const hour = (k: number) => { const m = 410 + Math.round(k * 22) * 5; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")} pm`; };

/** If anything goes wrong in the small cafe, the demo goes on without it. */
export class Careful extends Component<{ children: ReactNode; fail: () => void }, { off: boolean }> {
  state = { off: false }; static getDerivedStateFromError() { return { off: true }; } componentDidCatch(e: Error) { console.error(e); this.props.fail(); } render() { return this.state.off ? null : this.props.children; }
}

export function SmallCafe({ cafe, scene, spot, seen, want, sum, tap, open, back, counted, up, kind }: { cafe: Cafe; scene: Scene; spot: Spot | ""; counted: (gone: number) => void; open: (part: string) => void; back: () => void; seen: string[]; want: Want | ""; sum: number; kind: Kind; tap: (what: Spot | Toy) => void; up: (m: Mini | null) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), mini = useRef<Mini | null>(null), [ready, setReady] = useState(false), [bubbles, setBubbles] = useState<Bubble[]>([]), time = useRef<HTMLElement>(null), money = useRef<HTMLElement>(null), now = useRef({ tap, up, sum, cafe, part: 0 });
  const tick = (k: number) => { now.current.part = k; if (time.current) time.current.textContent = hour(k); if (money.current) money.current.textContent = now.current.sum ? rupees(Math.round((now.current.sum * k) / 5) * 5 === Math.round(now.current.sum / 5) * 5 ? now.current.sum : Math.round((now.current.sum * k) / 5) * 5) : ""; };
  useEffect(() => { now.current = { ...now.current, tap, up, sum, cafe }; tick(now.current.part); });
  useEffect(() => {
    let gone = false, m: Mini | null = null; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, no = () => { if (!gone) { setReady(false); now.current.up(null); } };
    void import("@/lib/mini").then((x) => x.mountMini(canvas.current!, { calm, tap: (w) => now.current.tap(w), bubbles: setBubbles, clock: tick, failed: no })).then((x) => { if (gone) return x.free(); m = mini.current = x; const c = now.current.cafe; x.wear({ main: paints[c.color].main, deep: paints[c.color].deep, mid: paints[c.color].mid }, true); x.name(c.name); setReady(true); now.current.up(x); }).catch((e) => { console.error(e); no(); });
    return () => { gone = true; m?.free(); };
  }, []);
  useEffect(() => { mini.current?.name(cafe.name); }, [cafe.name, ready]);
  useEffect(() => { const p = paints[cafe.color]; mini.current?.wear({ main: p.main, deep: p.deep, mid: p.mid }); }, [cafe.color, ready]);
  useEffect(() => { mini.current?.kind(cafe.kind); }, [cafe.kind, ready]);
  useEffect(() => { const m = mini.current; if (!m) return; if (scene !== "off") { m.wake(true); return; } const t = setTimeout(() => m.wake(false), 420); return () => clearTimeout(t); }, [scene, ready]); // it stops drawing while a screen covers it
  const top = want ? first[want] : [];
  return (
    <div className={`tr-mini ${scene}${ready ? " in" : ""}`} inert={scene === "off"}>
      <canvas ref={canvas} role="img" aria-label={`${cafe.name || "Your cafe"}, as a small model you can look into`} />
      {ready && scene === "map" && <ul className="tr-pins">{places.map((p) => <Pin key={p.id} mini={mini.current!} spot={p.id} name={p.name} icon={p.icon as IconName} hot={p.parts.some((x) => top.includes(x) && !seen.includes(x)) || (p.id === "safe" && want === "fees" && !numbers())} done={p.parts.length > 0 && p.parts.every((x) => seen.includes(x))} tap={() => { fx("tap"); tap(p.id); }} />)}</ul>}
      {ready && scene === "night" && bubbles.map((b) => <Talk key={b.id} mini={mini.current!} b={b} />)}
      {scene === "night" && ready && sum > 0 && <p className="tr-take"><small ref={time}>{hour(now.current.part)}</small><b ref={money} /><small>taken so far</small></p>}
      {(scene === "spot" || scene === "sums") && <button type="button" className="tr-backto" onClick={back}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.500 5.500 8 12l6.500 6.500" /></svg>Your cafe</button>}
      {scene === "spot" && spot && places.find((p) => p.id === spot)!.parts.length > 1 && <Picks ids={places.find((p) => p.id === spot)!.parts} seen={seen} mini={mini.current} open={open} />}
      {scene === "sums" && ready && [false, true].map((us) => <Stack key={String(us)} mini={mini.current!} us={us} />)}
      {scene === "sums" && <Sums kind={kind} mini={mini.current} done={counted} />}
    </div>
  );
}
function Pin({ mini, spot, name, icon, hot, done, tap }: { mini: Mini; spot: Spot; name: string; icon: IconName; hot: boolean; done: boolean; tap: () => void }) {
  const el = useRef<HTMLLIElement>(null); useEffect(() => mini.pin(el.current!, spot), [mini, spot]);
  return <li ref={el}><button type="button" className={hot ? "hot" : undefined} data-spot={spot} onClick={tap}><Icon name={icon} /><span>{name}</span>{done && <svg viewBox="0 0 24 24" role="img" aria-label="Seen"><path d="m5 12.500 4.500 4.500L19 7.500" /></svg>}</button></li>;
}
function Stack({ mini, us }: { mini: Mini; us: boolean }) {
  const el = useRef<HTMLSpanElement>(null); useEffect(() => mini.stack(el.current!, us), [mini, us]); return <span className="tr-stack" ref={el} aria-hidden="true">{us ? "CafeOS" : "Apps"}</span>;
}
/** What there is to see in one place. */
function Picks({ ids, seen, mini, open }: { ids: string[]; seen: string[]; mini: Mini | null; open: (part: string) => void }) {
  const box = useRef<HTMLUListElement>(null); useEffect(() => { mini?.room(0, innerWidth > 760 ? 0 : box.current!.offsetHeight + 8); return () => mini?.room(0, 0); }, [mini, ids]);
  return <ul className="tr-picks" ref={box}>{ids.map((id, i) => { const p = parts.find((x) => x.id === id)!; return <li key={id} style={{ "--i": i } as CSSProperties}><button type="button" onClick={() => { fx("tap"); open(id); }}><Icon name={p.icon as IconName} /><b>{p.name}</b>{seen.includes(id) && <svg viewBox="0 0 24 24" role="img" aria-label="Seen"><path d="m5 12.500 4.500 4.500L19 7.500" /></svg>}</button></li>; })}</ul>;
}
function Talk({ mini, b }: { mini: Mini; b: Bubble }) {
  const el = useRef<HTMLParagraphElement>(null); useEffect(() => mini.bubble(el.current!, b.id), [mini, b.id]);
  return <p className="tr-bub" ref={el}><span>{b.pic && <img src={b.pic} alt="" width={40} height={40} />}{b.text}</span></p>;
}

export type Numbers = { bills: number; share: number; each: number; cut: number };
let mine: Numbers | null = null;
/** What they put in, for the message at the end. Empty until they have moved something. */
export const numbers = () => (mine ? { ...mine, gone: kept((mine.bills * 30 * mine.share) / 100, mine.each, mine.cut) } : null);
const RANGE: [keyof Numbers, string, number, number, number, (v: number) => string][] = [["bills", "Bills a day", 5, 250, 5, String], ["share", "Through delivery apps", 0, 90, 5, (v) => `${v}%`], ["each", "Average bill", 30, 900, 10, rupees], ["cut", "What the apps take", 5, 40, 1, (v) => `${v}%`]];
/** Their own numbers. The coins in the safe upstairs grow with them. */
function Sums({ kind, mini, done }: { kind: Kind; mini: Mini | null; done: (gone: number) => void }) {
  const [v, setV] = useState<Numbers>(mine ?? { bills: 40, share: 25, each: sums.start[kind], cut: 25 }), gone = kept((v.bills * 30 * v.share) / 100, v.each, v.cut), box = useRef<HTMLElement>(null), was = useRef(0), tell = useRef(done);
  useEffect(() => { tell.current = done; }); useEffect(() => { if (!mine) return; const t = setTimeout(() => tell.current(gone), 1300); return () => clearTimeout(t); }, [gone]); // once they stop sliding
  useEffect(() => { mini?.coins(gone / 1000, 1); const n = Math.round(gone / 1000); if (n !== was.current) fx("note", n % 8); was.current = n; }, [gone, mini]);
  useEffect(() => { const el = box.current!, f = () => { if (innerWidth > 760) mini?.room(0, 0, el.offsetWidth + 32); else mini?.room(0, el.offsetHeight); }; f(); const o = new ResizeObserver(f); o.observe(el); return () => { o.disconnect(); mini?.room(0, 0); mini?.coins(0, 0); }; }, [mini]);
  return (
    <section className="tr-sums" ref={box} aria-label="Your own numbers">
      <p className="tr-gone" aria-live="polite"><b>{rupees(gone)}</b> <span>{sums.title}</span></p>
      {RANGE.map(([k, name, min, max, step, text]) => <label key={k}><span>{name}</span><input type="range" min={min} max={max} step={step} value={v[k]} aria-valuetext={text(v[k])} style={{ "--at": `${((v[k] - min) / (max - min)) * 100}%` } as CSSProperties} onChange={(e) => { const n = { ...v, [k]: Number(e.target.value) }; mine = n; setV(n); }} /><output>{text(v[k])}</output></label>)}
      <dl><div><dt>{sums.keep}</dt><dd>{rupees(gone / 2)}</dd></div><div><dt>{sums.us}</dt><dd>{rupees(plans[0].price)}</dd></div></dl><small>{sums.note} {sums.coin}.</small>
    </section>
  );
}
