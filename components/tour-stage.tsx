"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { FREE_MONTHS, plans } from "@/content/site";
import { asks, devices, kinds, outside, sums, type Device, type Kind } from "@/content/tour";
import { deal, kept, rupees, type Pay } from "@/lib/logic";
import { fx } from "@/lib/sound";
import { paints, type Cafe, type World } from "@/lib/tour";

/* The screens of the visitor's cafe: a guest's phone, and a bigger one that is the kitchen's or the owner's. Around them everything is white, black and still, so the only colour is the cafe's own. */

/** About how many ordinary letters wide a name is, so the sign always fits. */
const span = (t: string) => [...t].reduce((n, c) => n + (/[mw@]/i.test(c) ? 1.55 : /[iljtfr1' .,]/i.test(c) ? 0.62 : /[A-Z]/.test(c) ? 1.2 : 1), 0);

/** The sign over the door, at the end of the homepage and on the page where the team makes links. */
export function Sign({ cafe }: { cafe: Cafe }) {
  const name = cafe.name || "Your cafe", all = name.split(" "), long = Math.max(4.2, ...all.map(span), all.length > 2 ? span(name) / 2.1 : 0); let n = 0;
  return (
    <div className="tr-shop">
      <div className={cafe.name ? "tr-sign" : "tr-sign blank"} style={{ "--long": long.toFixed(2) } as CSSProperties}><i /><i /><p aria-label={name}>{all.map((x, i) => <span key={i}>{[...x].map((c) => <b key={n++}>{c}</b>)} </span>)}</p></div>
      <div className="tr-shelf" aria-hidden="true">{kinds[cafe.kind].stand.map((d, i) => <img key={d} src={`/demo/cut/${d}.webp`} alt="" style={{ "--i": i } as CSSProperties} draggable={false} />)}</div>
    </div>
  );
}

/** Their sign, painted while they type. The one thing in colour while Anna asks her questions. */
export function Board({ cafe, opening }: { cafe: Cafe; opening: boolean }) {
  const name = cafe.name || "Your cafe", all = name.split(" "), long = Math.max(4.4, ...all.map(span), span(name) / (span(name) > 9 ? 2 : 1));
  return <div className={`tr-board${cafe.name ? "" : " blank"}${opening ? " opening" : ""}`} style={{ "--long": long.toFixed(2) } as CSSProperties}><p>{name}</p></div>;
}

type Place = { w: number; h: number; s: number; x: number; y: number };
const PHONE = { w: 400, h: 800 }, WIDE = { w: 1120, h: 740 }, EDGE = 6;
/** Where each screen stands. On a phone there is one at a time; on a computer both, and the one in use is larger. */
function places(W: number, H: number, front: Device): { guest: Place; staff: Place; one: boolean } {
  if (W < 640) { const iw = W - 2 * EDGE, ih = H - 2 * EDGE, s = Math.max(0.78, Math.min(1, ih / 660)), w = Math.round(iw / s), h = Math.round(ih / s); return { one: true, guest: { w, h, s, x: front === "guest" ? EDGE : -W, y: EDGE }, staff: { w, h, s, x: front === "guest" ? W : EDGE, y: EDGE } }; }
  const gap = 32, room = H - 48, guest = front === "guest", a = Math.min(1.05, room / PHONE.h) * (guest ? 1 : 0.6), b = Math.min(guest ? 0.62 : 1.15, (W - 48 - gap - PHONE.w * a) / WIDE.w, room / WIDE.h), all = PHONE.w * a + gap + WIDE.w * b, x = (W - all) / 2, floor = H - 40;
  return { one: false, guest: { ...PHONE, s: a, x, y: floor - PHONE.h * a }, staff: { ...WIDE, s: b, x: x + PHONE.w * a + gap, y: floor - WIDE.h * b } };
}
export function Stage({ world, front, where, second, hidden, cafe, foot, children }: { world: World; front: Device; /** Whose screen this is, in words. */ where: string; second: boolean; hidden: boolean; cafe: Cafe; /** A row under the screens. */ foot?: ReactNode; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), [size, setSize] = useState<[number, number]>([0, 0]);
  useLayoutEffect(() => { const el = box.current!, f = () => setSize([el.clientWidth, el.clientHeight]); f(); const o = new ResizeObserver(f); o.observe(el); return () => o.disconnect(); }, []);
  const p = places(size[0] || 360, size[1] || 480, front), css = (q: Place) => ({ width: q.w, height: q.h, "--s": q.s.toFixed(4), transform: `translate3d(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px, 0) scale(${q.s.toFixed(4)})` }) as CSSProperties, wide = front === "guest" ? (p.one ? devices.owner : "Your screen") : front === "owner" && !p.one ? "Your screen" : where;
  const tag = (t: string) => <p className="tr-tag"><b>{t}</b><span>Demo, no real money</span></p>;
  return (
    <div className={hidden ? "tr-screens away" : "tr-screens"} style={{ "--left": `${p.guest.x}px` } as CSSProperties} inert={hidden}>
      <div className={p.one ? "tr-counter one" : "tr-counter"} ref={box}>
        <div className={front === "guest" ? "tr-dev phone now" : "tr-dev phone"} style={css(p.guest)}>{p.one && tag(front === "guest" ? where : devices.guest)}<iframe data-screen="guest" title={`${cafe.name || "The cafe"} on a guest's phone`} src={world.src("guest")} />{children}</div>
        {(second || !p.one) && <div className={front === "guest" ? "tr-dev wide" : "tr-dev wide now"} style={css(p.staff)}>{p.one && tag(wide)}<iframe data-screen="staff" title={front === "kitchen" ? "The kitchen's screen" : "Your own screen"} src={world.src("staff")} /></div>}
        {!p.one && <><p className="tr-cap" style={{ left: p.guest.x + (PHONE.w * p.guest.s) / 2 }}>{front === "guest" ? where : devices.guest}</p><p className="tr-cap" style={{ left: p.staff.x + (WIDE.w * p.staff.s) / 2 }}>{wide}</p></>}
      </div>
      {foot}
    </div>
  );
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
export function PlanSlip({ plan, pay, cafe, gone, set, sent }: { plan: "starter" | "growth"; pay: Pay; cafe: Cafe; /** What they said goes to delivery apps in a month. */ gone: number; set: (pay: Pay) => void; sent: boolean }) {
  const p = plans.find((x) => x.id === plan)!, d = deal(p.price), name = cafe.name || "Your cafe", year = pay === "yearly";
  return (
    <div className="tr-bill"><div className="tr-roll" key={plan + pay}><article className="tr-paper" style={{ "--main": paints[cafe.color].main } as CSSProperties} aria-label={`${p.name} for ${name}`}>
      <h2 style={{ "--long": Math.max(6, span(name)).toFixed(1) } as CSSProperties}>{name}</h2><p className="tr-plan"><b>{p.name}</b><span>{p.forWhom}</span></p>
      <ul>{p.includes.map((i) => <li key={i.name}>{i.name}</li>)}</ul>
      {year ? <dl><div><dt>12 months</dt><dd><s>{rupees(d.full)}</s></dd></div><div><dt>{FREE_MONTHS} months free</dt><dd>&minus;{rupees(d.save)}</dd></div><div className="tr-total"><dt>For the year</dt><dd>{rupees(d.year)}</dd></div></dl> : <dl><div className="tr-total"><dt>Each month</dt><dd>{rupees(p.price)}</dd></div></dl>}
      <p className="tr-each">{year ? `That's ${rupees(d.each)} a month, and your price can't change during the year.` : `Cancel before your next payment. A whole year is ${rupees(d.year)}, with ${FREE_MONTHS} months free.`} Nothing to pay now.</p>{!sent && <button type="button" className="tr-swap" onClick={() => set(year ? "monthly" : "yearly")}>{year ? "Pay monthly instead" : "Pay yearly instead"}</button>}{gone >= p.price && <p className="tr-each tr-apps">You said about <b>{rupees(gone)}</b> a month goes to delivery apps.</p>}{sent && <strong className="tr-stamp">Received</strong>}
    </article></div>
    </div>
  );
}
