"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { FREE_MONTHS, plans } from "@/content/site";
import { asks, first, kinds, outside, parts, sides, type Device, type Part, type Want } from "@/content/tour";
import { deal, rupees, type Pay } from "@/lib/logic";
import type { Cafe, World } from "@/lib/tour";
import { Icon, type IconName } from "./icon";

/* The counter the visitor's cafe stands on: a guest's phone, and a bigger screen that is the kitchen's or the owner's. */

/** About how many ordinary letters wide a name is, so the sign always fits. */
const span = (t: string) => [...t].reduce((n, c) => n + (/[mw@]/i.test(c) ? 1.55 : /[iljtfr1' .,]/i.test(c) ? 0.62 : /[A-Z]/.test(c) ? 1.2 : 1), 0);

/** The sign over the door, painted while they type. */
export function Sign({ cafe }: { cafe: Cafe }) {
  const name = cafe.name || "Your cafe", all = name.split(" "), long = Math.max(4.2, ...all.map(span), all.length > 2 ? span(name) / 2.1 : 0); let n = 0;
  return (
    <div className="tr-shop">
      <div className={cafe.name ? "tr-sign" : "tr-sign blank"} style={{ "--long": long.toFixed(2) } as CSSProperties}><i /><i /><p aria-label={name}>{all.map((x, i) => <span key={i}>{[...x].map((c) => <b key={n++}>{c}</b>)} </span>)}</p></div>
      <div className="tr-shelf" aria-hidden="true">{kinds[cafe.kind].stand.map((d, i) => <img key={d} src={`/demo/cut/${d}.webp`} alt="" style={{ "--i": i } as CSSProperties} draggable={false} />)}</div>
    </div>
  );
}

type Place = { w: number; h: number; s: number; x: number; y: number };
const PHONE = { w: 400, h: 800 }, WIDE = { w: 1120, h: 740 };
/** Where each screen stands. On a phone one screen fills the counter; on a computer the one in use is larger. */
function places(W: number, H: number, front: Device): { guest: Place; staff: Place; one: boolean } {
  if (W < 760) { const s = Math.max(0.78, Math.min(1, H / 660)), w = Math.round(W / s), h = Math.round(H / s); return { one: true, guest: { w, h, s, x: front === "guest" ? 0 : -W * 1.06, y: 0 }, staff: { w, h, s, x: front === "guest" ? W * 1.06 : 0, y: 0 } }; }
  const gap = 28, room = H - 58, guest = front === "guest", a = Math.min(1.05, room / PHONE.h) * (guest ? 1 : 0.6), b = Math.min(guest ? 0.62 : 1.15, (W - 48 - gap - PHONE.w * a) / WIDE.w, room / WIDE.h), all = PHONE.w * a + gap + WIDE.w * b, x = (W - all) / 2, floor = H - 34;
  return { one: false, guest: { ...PHONE, s: a, x, y: floor - PHONE.h * a }, staff: { ...WIDE, s: b, x: x + PHONE.w * a + gap, y: floor - WIDE.h * b } };
}
export function Stage({ world, front, second, hidden, cafe, children }: { world: World; front: Device; second: boolean; hidden: boolean; cafe: Cafe; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), [size, setSize] = useState<[number, number]>([0, 0]);
  useLayoutEffect(() => { const el = box.current!, f = () => setSize([el.clientWidth, el.clientHeight]); f(); const o = new ResizeObserver(f); o.observe(el); return () => o.disconnect(); }, []);
  const p = places(size[0] || 360, size[1] || 560, front), css = (q: Place) => ({ width: q.w, height: q.h, transform: `translate3d(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px, 0) scale(${q.s.toFixed(4)})` });
  return (
    <div className={`tr-counter${hidden ? " away" : ""}${p.one ? " one" : ""}`} ref={box} inert={hidden}>
      <div className={front === "guest" ? "tr-dev phone now" : "tr-dev phone"} style={css(p.guest)}><iframe data-screen="guest" title={`${cafe.name || "The cafe"} on a guest's phone`} src={world.src("guest")} />{children}</div>
      {(second || !p.one) && <div className={front === "guest" ? "tr-dev wide" : "tr-dev wide now"} style={css(p.staff)}><iframe data-screen="staff" title={front === "kitchen" ? "The kitchen's screen" : "Your own screen"} src={world.src("staff")} /></div>}
      {!p.one && <><i className="tr-steel" aria-hidden="true" /><small className="tr-cap" style={{ left: p.guest.x + (PHONE.w * p.guest.s) / 2 }}>Your guest&rsquo;s phone</small><small className="tr-cap" style={{ left: p.staff.x + (WIDE.w * p.staff.s) / 2 }}>{front === "kitchen" ? "Your kitchen" : "Your screen"}</small></>}
    </div>
  );
}

export type Note = { title: string; body: string; url: string; to: "guest" | "owner" };
/** A notification on the guest's phone, as the app really sends it. */
export const Buzz = ({ note, cafe, open }: { note: Note; cafe: string; open: () => void }) => <button type="button" className="tr-buzz" onClick={open}><Icon name="bell" once /><span><b>{note.title}</b><small>{note.body}</small></span><em>{cafe}</em></button>;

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

const Row = ({ p, seen, open, big }: { p: Part; seen: boolean; open: (id: string) => void; big?: boolean }) => <li><button type="button" onClick={() => open(p.id)}><Icon name={p.icon as IconName} once={big} /><span><b>{p.name}</b>{p.line && <small>{p.line}</small>}</span>{seen && <svg viewBox="0 0 24 24" role="img" aria-label="Seen"><path d="m5 12.500 4.500 4.500L19 7.500" /></svg>}</button></li>;
/** Everything there is to see. What they asked for is on top. */
export function List({ seen, want, open, quiet, hush }: { seen: string[]; want: Want | ""; open: (id: string) => void; quiet: boolean; hush: (v: boolean) => void }) {
  const box = useRef<HTMLDivElement>(null), top = want ? first[want] : []; useEffect(() => { box.current?.focus({ preventScroll: true }); }, []);
  return (
    <div className="tr-map" role="region" aria-label="All parts" tabIndex={-1} ref={box}>
      {want && <section className="side-top"><h2>What you asked for</h2><ul>{top.map((id) => <Row key={id} p={parts.find((p) => p.id === id)!} seen={seen.includes(id)} open={open} big />)}</ul></section>}
      {(Object.keys(sides) as Part["side"][]).map((s) => <section key={s} className={`side-${s}`}><h2>{sides[s]}</h2><ul>{parts.filter((p) => p.side === s && !top.includes(p.id)).map((p) => <Row key={p.id} p={p} seen={seen.includes(p.id)} open={open} />)}</ul></section>)}
      <button type="button" className="tr-hush" aria-pressed={quiet} onClick={() => hush(!quiet)}>{quiet ? "Bring Anna back" : "Look around without Anna"}</button>
    </div>
  );
}
/** Ready questions. She says the answer, and it stays under the question. */
export function Asks({ at, ask }: { at: number; ask: (i: number) => void }) {
  return <div className="tr-map tr-asks" role="region" aria-label="Ask Anna"><h2>Ask Anna</h2><ul>{asks.map((x, i) => <li key={x.q}><button type="button" aria-expanded={at === i} onClick={() => ask(i)}>{x.q}</button>{at === i && <p>{x.a}</p>}</li>)}</ul></div>;
}

/** What it costs, on paper. The yearly total always stands next to the monthly price. */
export function PlanSlip({ plan, pay, cafe, gone, set, sent }: { plan: "starter" | "growth"; pay: Pay; cafe: Cafe; /** What they said goes to delivery apps in a month. */ gone: number; set: (p: "starter" | "growth", pay: Pay) => void; sent: boolean }) {
  const p = plans.find((x) => x.id === plan)!, d = deal(p.price), name = cafe.name || "Your cafe", year = pay === "yearly";
  return (
    <div className="tr-bill"><div className="tr-roll" key={plan + pay}><article className="tr-paper" aria-label={`${p.name} for ${name}`}>
      <h2 style={{ "--long": Math.max(6, span(name)).toFixed(1) } as CSSProperties}>{name}</h2><p className="tr-plan"><b>{p.name}</b><span>{p.forWhom}</span></p>
      <ul>{p.includes.map((i) => <li key={i.name}>{i.name}</li>)}</ul>
      {year ? <dl><div><dt>12 months</dt><dd><s>{rupees(d.full)}</s></dd></div><div><dt>{FREE_MONTHS} months free</dt><dd>&minus;{rupees(d.save)}</dd></div><div className="tr-total"><dt>For the year</dt><dd>{rupees(d.year)}</dd></div></dl> : <dl><div className="tr-total"><dt>Each month</dt><dd>{rupees(p.price)}</dd></div></dl>}
      <p className="tr-each">{year ? `That's ${rupees(d.each)} a month. Your price can't change during the year.` : `Cancel before your next payment. A whole year is ${rupees(d.year)}, with ${FREE_MONTHS} months free.`}</p><p className="tr-each">Nothing to pay now.</p>{gone >= p.price && <p className="tr-each tr-apps">You said about <b>{rupees(gone)}</b> a month goes to delivery apps.</p>}{sent && <strong className="tr-stamp">Received</strong>}
    </article></div>
      {!sent && <div className="tr-swap"><button type="button" onClick={() => set(plan === "growth" ? "starter" : "growth", pay)}>{plan === "growth" ? "See Starter" : "See Growth"}</button><button type="button" onClick={() => set(plan, year ? "monthly" : "yearly")}>{year ? "Pay monthly" : "Pay yearly"}</button></div>}
    </div>
  );
}
