"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { FREE_MONTHS, plans } from "@/content/site";
import { asks, devices, kinds, outside, own, sums, type Device, type Kind, type Part } from "@/content/tour";
import { lines, width } from "@/lib/letters";
import { deal, kept, rupees, type Pay } from "@/lib/logic";
import { fx } from "@/lib/sound";
import type { Mark } from "@/lib/own-menu";
import { paints, type Cafe, type World } from "@/lib/tour";

/* The visitor's cafe as posters: a flat colour for each part of it, one giant word, and in front of it the real app on a phone or a tablet. Everything else we show is paper. */

/** Giant letters, every line as wide as its place. */
const Letters = ({ of, most = 2, as: T = "p", className, style }: { of: string; most?: number; as?: "p" | "h2"; className: string; style?: CSSProperties }) => <T className={`tr-big ${className}`} aria-label={of} style={{ "--n": lines(of, most).length, ...style } as CSSProperties}>{lines(of, most).map((l) => <span key={l} aria-hidden="true" style={{ "--w": Math.max(1.1, width(l)).toFixed(3) } as CSSProperties}>{l}</span>)}</T>;

/** The cafe's name and what it sells, on the page where the team makes links. */
export const Sign = ({ cafe }: { cafe: Cafe }) => <div className="tr-shop"><Letters of={cafe.name || "Your cafe"} className={cafe.name ? "tr-wall" : "tr-wall blank"} /><div className="tr-shelf" aria-hidden="true">{kinds[cafe.kind].stand.map((d, i) => <img key={d} src={`/demo/cut/${d}.webp`} alt="" style={{ "--i": i } as CSSProperties} draggable={false} />)}</div></div>;

/** Their name on the wall, as large as it fits. It is written while they type, and Anna stands in front of it. */
export const Wall = ({ cafe, opening }: { cafe: Cafe; opening: boolean }) => <Letters of={cafe.name || "Your cafe"} className={`tr-wall${cafe.name ? "" : " blank"}${opening ? " opening" : ""}`} />;

/** Where a screen is used. Its word stands behind it. */
export type Spot = "table" | "kitchen" | "counter" | "home" | "office";
const SPOTS: Record<Spot, string> = { table: "Table 4", kitchen: "Kitchen", counter: "Counter", home: "At home", office: "Office" };
/** Sizes in the app's own pixels: the screen, its edge, and the line with the time on top. */
const PHONE = { w: 396, h: 812, edge: 10, bar: 28 }, PAD = { w: 480, h: 660, edge: 18, bar: 28 }, LAP = { w: 1120, h: 700, edge: 16, bar: 28 }, HEAD = 48;
type Place = { w: number; h: number; s: number; x: number; y: number; edge: number };
/** Where each screen stands. On a phone there is one at a time: first it comes up under the giant word, then it is close enough to use. On a computer there are both, and the one in use is larger. */
function places(W: number, H: number, front: Device, near: boolean, rest: boolean, foot: number): { guest: Place; staff: Place; one: boolean } {
  if (W < 640) {
    const one = (d: typeof PHONE): Place => {
      const ow = d.w + 2 * d.edge, side = Math.max(10, W * 0.04), close = (W - 2 * side) / ow, far = (W * 0.74) / ow;
      return near ? { w: d.w, h: rest ? Math.round((H - foot - HEAD - 4) / close - d.edge - d.bar) : d.h, s: close, x: side, y: HEAD + 4, edge: d.edge } : { w: d.w, h: d.h, s: far, x: (W - ow * far) / 2, y: HEAD + W * 0.23, edge: d.edge };
    };
    return { one: true, guest: one(PHONE), staff: one(front === "kitchen" ? PAD : PHONE) };
  }
  const out = (d: typeof PHONE) => ({ w: d.w + 2 * d.edge, h: d.h + d.bar + 2 * d.edge }), P = out(PHONE), L = out(LAP), gap = 34, room = H - 52 - foot, guest = front === "guest", a = Math.min(1.02, room / P.h) * (guest ? 1 : 0.6), b = Math.min(guest ? 0.6 : 1.1, (W - 56 - gap - P.w * a) / L.w, room / L.h), x = (W - (P.w * a + gap + L.w * b)) / 2, floor = H - 44 - foot;
  return { one: false, guest: { w: PHONE.w, h: PHONE.h, s: a, x, y: floor - P.h * a, edge: PHONE.edge }, staff: { w: LAP.w, h: LAP.h, s: b, x: x + P.w * a + gap, y: floor - L.h * b, edge: LAP.edge } };
}
export function Stage({ world, front, spot, where, phone, second, hidden, cafe, foot, paper, lead, children }: { world: World; front: Device; spot: Spot; /** Whose screen this is, in words. */ where: string; /** And whose phone stands next to it. */ phone: string; second: boolean; hidden: boolean; cafe: Cafe; /** A row under the screens. */ foot?: ReactNode; /** The day, printed by the app itself, to put on the table. */ paper: HTMLCanvasElement | null; /** How long a new place is seen whole, before the camera moves in. */ lead: number; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), guest = useRef<HTMLDivElement>(null), staff = useRef<HTMLDivElement>(null), [size, setSize] = useState<[number, number]>([0, 0]), shot = `${paper ? "paper" : spot}-${front}`, [near, setNear] = useState(""), [rest, setRest] = useState("");
  useLayoutEffect(() => { const el = box.current!, f = () => setSize([el.clientWidth, el.clientHeight]); f(); const o = new ResizeObserver(f); o.observe(el); return () => o.disconnect(); }, []);
  useEffect(() => { // every new place is seen whole for a moment, then the camera moves in; the app gets its final height once it stands still
    if (hidden) return; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, el = (front === "guest" ? guest : staff).current; if (!calm && !paper) el?.animate([{ opacity: 0, translate: "0 34px" }, { opacity: 1, translate: "0 0" }], { duration: 420, easing: "cubic-bezier(0.2, 0.9, 0.3, 1)" });
    const a = setTimeout(() => setNear(shot), calm ? 0 : lead), b = setTimeout(() => setRest(shot), calm ? 0 : lead + 720); return () => { clearTimeout(a); clearTimeout(b); };
  }, [shot, hidden, front, paper, lead]);
  const close = near === shot, p = places(size[0] || 360, size[1] || 480, front, close, rest === shot, foot ? 46 : 0), css = (q: Place) => ({ width: q.w, borderWidth: q.edge, "--h": `${q.h}px`, transform: `translate3d(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px, 0) scale(${q.s.toFixed(4)})` }) as CSSProperties;
  const bar = <p className="tr-bar"><b>8:40</b><span>Demo, no real money</span></p>, wide = front === "guest" ? "Your screen" : front === "owner" ? "Your screen" : where;
  return (
    <div className={`tr-screens${hidden ? " tr-off" : ""}${close && p.one && !paper ? " tr-near" : ""}${paper ? " tr-printed" : ""}`} style={{ "--left": `${p.guest.x}px` } as CSSProperties} inert={hidden}>
      <div className={p.one ? "tr-counter one" : "tr-counter"} ref={box}>
        {/* on a computer the word stands on top of the large screen */}{!paper && <Letters key={spot + front} of={front === "owner" ? (p.one ? "Your phone" : "Your screen") : SPOTS[spot]} most={1} className="tr-place" style={p.one ? undefined : ({ left: p.staff.x, width: (LAP.w + 2 * LAP.edge) * p.staff.s, top: "auto", bottom: size[1] - p.staff.y + 12, "--cap": `${Math.max(44, p.staff.y - 26)}px` } as CSSProperties)} />}
        <div className={`tr-dev phone${front === "guest" ? " now" : ""}`} ref={guest} style={css(p.guest)}>{bar}<iframe data-screen="guest" title={`${cafe.name || "The cafe"} on a guest's phone`} src={world.src("guest")} />{children}</div>
        {(second || !p.one) && <div className={`tr-dev ${p.one && front !== "kitchen" ? "phone" : "wide"}${front === "guest" ? "" : " now"}`} ref={staff} style={css(p.staff)}>{bar}<iframe data-screen="staff" title={front === "kitchen" ? "The kitchen's screen" : "Your own screen"} src={world.src("staff")} /></div>}
        {!p.one && !paper && <><p className="tr-cap" style={{ left: p.guest.x + ((PHONE.w + 20) * p.guest.s) / 2 }}>{front === "guest" ? where : phone}</p><p className="tr-cap" style={{ left: p.staff.x + ((LAP.w + 32) * p.staff.s) / 2 }}>{wide}</p></>}
        {paper && <Printed from={paper} size={size} top={p.one ? 58 : 20} />}
      </div>
      {foot}
    </div>
  );
}
/** The slip the app has just printed. */
function Printed({ from, size: [W, H], top }: { from: HTMLCanvasElement; size: [number, number]; top: number }) {
  const c = useRef<HTMLCanvasElement>(null), w = Math.min(W * 0.72, ((H - top - 16) * from.width) / from.height, 380), h = (w * from.height) / from.width;
  useLayoutEffect(() => { const x = c.current!; x.width = 720; x.height = Math.round((720 * from.height) / from.width); const g = x.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(from, 0, 0, x.width, x.height); }, [from]);
  return <div className="tr-lies" role="img" aria-label="Your day, printed on one slip"><canvas ref={c} style={{ width: w, height: h, left: (W - w) / 2, top }} /></div>;
}

export type Note = { title: string; body: string; url: string; to: "guest" | "owner" };
/** A notification, as the app really sends it. */
export const Buzz = ({ note, cafe, open }: { note: Note; cafe: string; open: () => void }) => <button type="button" className="tr-buzz" onClick={open}><i aria-hidden="true">{[...cafe.trim()][0]?.toUpperCase()}</i><span><b>{note.title}</b><small>{note.body}</small></span></button>;

export type Out = { kind: keyof typeof outside; text?: string; amount?: string };
export function kindOf(href: string, file?: string): Out {
  if (file || href.startsWith("blob:")) return { kind: "file" }; let u: URL; try { u = new URL(href); } catch { return { kind: "other" }; }
  if (/(^|\.)(wa\.me|whatsapp\.com)$/.test(u.hostname)) return { kind: "wa", text: u.searchParams.get("text") ?? "" }; if (u.protocol === "upi:") { const am = Number(u.searchParams.get("am") ?? new URLSearchParams(href.split("?")[1]).get("am")); return { kind: "upi", amount: am ? rupees(am) : undefined }; }
  if (u.protocol === "tel:") return { kind: "tel" }; if (/maps|google\.[a-z.]+$|geo:/.test(u.host + u.protocol)) return { kind: "map" }; return { kind: "other" };
}
/** Shown where the real thing would leave for another app. */
export function Leaving({ out, close }: { out: Out; close: () => void }) {
  const t = outside[out.kind], b = useRef<HTMLButtonElement>(null); useEffect(() => { b.current?.focus({ preventScroll: true }); }, []);
  return <div className="tr-over" onClick={(e) => { if (e.target === e.currentTarget) close(); }}><section className={`tr-out ${out.kind}`} role="dialog" aria-label={t.title}><h2>{t.title}</h2>{out.text && <p className="tr-chat">{out.text}</p>}{out.amount && <p className="tr-sum">{out.amount}</p>}<p>{t.text}</p><button type="button" className="btn" ref={b} onClick={close}>Okay</button></section></div>;
}

export type Choice = { label: string; run: () => void };
/** A question with a few answers. Big rows, because it is the only thing to do. */
export const Choices = ({ of }: { of: Choice[] }) => <ul className="tr-pick" key={of[0].label}>{of.map((c) => <li key={c.label}><button type="button" onClick={() => { fx("tap"); c.run(); }}>{c.label}</button></li>)}</ul>;
/** Ready questions. She says the answer, and it stays under the question. */
export function Asks({ at, ask, hush }: { at: number; ask: (i: number) => void; hush: () => void }) {
  const box = useRef<HTMLDivElement>(null); useEffect(() => { box.current?.focus({ preventScroll: true }); }, []);
  return <div className="tr-sheet tr-asks" role="region" aria-label="Ask Anna" tabIndex={-1} ref={box}><ul>{asks.map((x, i) => <li key={x.q}><button type="button" aria-expanded={at === i} onClick={() => ask(i)}>{x.q}</button>{at === i && <p>{x.a}</p>}</li>)}</ul><button type="button" className="tr-hush" onClick={hush}>Look around without Anna</button></div>;
}

/** A photo of a menu, while it is being read: each line is marked when it really has been. */
export type Shot = { url: string; w: number; h: number; /** How many lines there are, once that is known. */ all: number; /** What was in it. */ found?: string; ours?: boolean };
/** The menu to try it with, for someone who doesn't have theirs at hand. Made by us, no real cafe. */
export const SAMPLE: Shot = { url: "/start/menu.webp", w: 1015, h: 1500, all: 0, ours: true };
export function mark(svg: SVGSVGElement | null, m: Mark) {
  if (!svg) return; const N = "http://www.w3.org/2000/svg", g = document.createElementNS(N, "g"), r = document.createElementNS(N, "rect"); g.setAttribute("transform", `translate(${m.x} ${m.y}) rotate(${(m.t * 180) / Math.PI})`);
  for (const [k, v] of Object.entries({ x: -m.w / 2, y: -m.h / 2, width: m.w, height: m.h, rx: m.h * 0.14 })) r.setAttribute(k, String(v)); g.append(r); svg.append(g);
}
const Camera = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.500 8.500a2 2 0 0 1 2-2h2.200l1.500-2.200h5.600l1.500 2.200h2.200a2 2 0 0 1 2 2v8.500a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" /><circle cx="12" cy="12.600" r="3.500" /></svg>;
export const Snap = ({ take }: { take: () => void }) => <button type="button" className="tr-cam" onClick={take}><Camera />{own.button}</button>;
/** The photo, and the lines that have been read. */
export function MenuShot({ shot, marks, lines, count, take }: { shot: Shot | null; marks: RefObject<SVGSVGElement | null>; /** What has been read of this photo so far. */ lines: RefObject<Mark[]>; count: RefObject<HTMLElement | null>; take: () => void }) {
  const s = shot ?? SAMPLE; useLayoutEffect(() => { marks.current?.replaceChildren(); lines.current.forEach((l) => mark(marks.current, l)); }, [s.url, marks, lines]); // the photo is turned the right way up while the first lines are already being read
  return (
    <section className={`tr-shot${!shot ? "" : shot.found ? " read" : shot.all ? " on" : " wait"}`} aria-label="A photo of a menu">
      <div><figure key={s.url} style={{ "--r": s.w / s.h } as CSSProperties}><img src={s.url} alt={s.ours ? "A printed menu with coffee, chai, shakes, snacks and mains" : "Your menu"} draggable={false} /><svg ref={marks} viewBox={`0 0 ${s.w} ${s.h}`} aria-hidden="true" /></figure></div>
      {shot ? <p role="status">{shot.found ?? (shot.all ? <>{own.line} <b ref={count}>0</b> {own.of} {shot.all}</> : own.wait)}</p> : <Snap take={take} />}
    </section>
  );
}

export type Numbers = { bills: number; share: number; each: number; cut: number };
let mine: Numbers | null = null;
/** What they put in, for the message at the end. Empty until they have moved something. */
export const numbers = () => (mine ? { ...mine, gone: kept((mine.bills * 30 * mine.share) / 100, mine.each, mine.cut) } : null);
const RANGE: [keyof Numbers, string, number, number, number, (v: number) => string][] = [["bills", "Bills a day", 5, 250, 5, String], ["share", "Through delivery apps", 0, 90, 5, (v) => `${v}%`], ["each", "Average bill", 30, 900, 10, rupees], ["cut", "What the apps take", 5, 40, 1, (v) => `${v}%`]];
/** Their own numbers: what goes to delivery apps in a month, next to what CafeOS costs, drawn to the same scale. */
export function Sums({ kind, done }: { kind: Kind; done: (gone: number) => void }) {
  const [v, setV] = useState<Numbers>(mine ?? { bills: 40, share: 25, each: sums.start[kind], cut: 25 }), gone = kept((v.bills * 30 * v.share) / 100, v.each, v.cut), us = plans[0].price, most = Math.max(gone, us), was = useRef(0), tell = useRef(done);
  useEffect(() => { tell.current = done; }); useEffect(() => { if (!mine) return; const t = setTimeout(() => tell.current(gone), 1300); return () => clearTimeout(t); }, [gone]); // once they stop sliding
  useEffect(() => { const n = Math.round(gone / 1000); if (n !== was.current && mine) fx("note", n % 8); was.current = n; }, [gone]);
  return (
    <section className="tr-sheet tr-sums" aria-label="Your own numbers">
      <dl aria-live="polite">{[[sums.title, gone], [sums.us, us]].map(([t, n]) => <div key={t}><dt>{t}</dt><dd>{rupees(n as number)}</dd><i style={{ "--w": (n as number) / most } as CSSProperties} aria-hidden="true" /></div>)}</dl>
      <div className="tr-range">{RANGE.map(([k, name, min, max, step, text]) => <label key={k}><span>{name}</span><output>{text(v[k])}</output><input type="range" min={min} max={max} step={step} value={v[k]} aria-valuetext={text(v[k])} style={{ "--at": `${((v[k] - min) / (max - min)) * 100}%` } as CSSProperties} onChange={(e) => { const n = { ...v, [k]: Number(e.target.value) }; mine = n; setV(n); }} /></label>)}</div>
      <p>{sums.keep} <b>{rupees(gone / 2)}</b>. {sums.note}</p>
    </section>
  );
}

/** What it costs, on paper. The yearly total always stands next to the monthly price. */
export function PlanSlip({ plan, pay, cafe, gone, set, sent }: { plan: Part["plan"]; pay: Pay; cafe: Cafe; /** What they said goes to delivery apps in a month. */ gone: number; set: (pay: Pay) => void; sent: boolean }) {
  const p = plans.find((x) => x.id === plan)!, d = deal(p.price), name = cafe.name || "Your cafe", year = pay === "yearly";
  return (
    <div className="tr-bill"><div className="tr-roll" key={plan + pay}><article className="tr-paper" style={{ "--main": paints[cafe.color].main } as CSSProperties} aria-label={`${p.name} for ${name}`}>
      <Letters as="h2" of={name} className="tr-name" /><p className="tr-plan"><b>{p.name}</b><span>{p.forWhom}</span></p>
      <ul>{p.includes.map((i) => <li key={i.name}>{i.name}</li>)}</ul>
      {year ? <dl><div><dt>12 months</dt><dd><s>{rupees(d.full)}</s></dd></div><div><dt>{FREE_MONTHS} months free</dt><dd>&minus;{rupees(d.save)}</dd></div><div className="tr-total"><dt>For the year</dt><dd>{rupees(d.year)}</dd></div></dl> : <dl><div className="tr-total"><dt>Each month</dt><dd>{rupees(p.price)}</dd></div></dl>}
      <p className="tr-each">{year ? `That's ${rupees(d.each)} a month, and your price can't change during the year.` : `Cancel before your next payment. A whole year is ${rupees(d.year)}, with ${FREE_MONTHS} months free.`} Nothing to pay now.</p>{!sent && <button type="button" className="tr-swap" onClick={() => set(year ? "monthly" : "yearly")}>{year ? "Pay monthly instead" : "Pay yearly instead"}</button>}{gone >= p.price && <p className="tr-each tr-apps">You said about <b>{rupees(gone)}</b> a month goes to delivery apps.</p>}{sent && <strong className="tr-stamp">Received</strong>}
    </article></div>
    </div>
  );
}
