"use client";

import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { pocket, pocketMenu } from "@/content/site";
import { rupees } from "@/lib/logic";

/** The colours a cafe can really choose in the app. Keep in step with lib/colors.ts there. */
const paints = [["Blue", "#2453a6", "#193d7d", "#eaeff7", "#afc7ef"], ["Orange", "#d2400d", "#a93209", "#f6ede8", "#f8b79a"], ["Green", "#1f6b45", "#154d31", "#eaf1ec", "#a8d4b8"], ["Plum", "#85305f", "#632246", "#f4ecf1", "#e2b3cf"], ["Brown", "#7d4720", "#5d3416", "#f3ede6", "#dfc0a2"], ["Black", "#23272a", "#0f1213", "#edeeee", "#c4c9c9"]] as const;
const views = [["pile", "Pile", "m4 9 8-3 3 7.5-8 3zM12.5 15.5l1 3.5 6.5-2-2.5-7.5-2 .6"], ["stack", "Stack", "M5 11h14v8H5zM6.5 8h11M8 5h8"], ["grid", "Grid", "M5 5h5.5v5.5H5zM13.5 5H19v5.5h-5.5zM5 13.5h5.5V19H5zM13.5 13.5H19V19h-5.5z"]] as const;
type View = (typeof views)[number][0];
type Place = { x: number; y: number; r: number; s: number };

/* Where each dish sits, in ems, for a card that is 10 wide. The phone's screen is 18 wide. */
const loose: Place[] = [{ x: 3.7, y: 6.6, r: 4, s: 1.12 }, { x: -2.6, y: 0.4, r: -9, s: 0.92 }, { x: 9.8, y: 0.2, r: 8, s: 0.9 }, { x: 11.2, y: 9.6, r: -7, s: 0.94 }, { x: -3.4, y: 10.6, r: 8, s: 0.94 }, { x: 4.4, y: 17.4, r: -5, s: 0.96 }, { x: 13, y: 18.6, r: 9, s: 0.88 }, { x: -4.6, y: 19.6, r: -8, s: 0.88 }];
const over = [6, 2, 1, 5, 4, 3, 7, 0];
const placeOf = (v: View, i: number): Place => (v === "pile" ? loose[i] : v === "stack" ? { x: 0.9, y: 0.4 + i * 2.95, r: 0, s: 1.62 } : { x: 0.7 + (i % 2) * 8.5, y: 0.4 + Math.floor(i / 2) * 10.7, r: 0, s: 0.81 });
const Marks = ({ n, of }: { n: number; of: number }) => <span className="pk-marks">{Array.from({ length: of }, (_, i) => <i key={i} className={i < n ? "on" : ""} />)}</span>;

/** A cafe's own app, to play with. Nothing here is ordered or saved. */
export function Pocket() {
  const [paint, setPaint] = useState(0), [tab, setTab] = useState<"menu" | "wallet">("menu"), [view, setView] = useState<View>("pile"), [open, setOpen] = useState<number | null>(null), [count, setCount] = useState(0), [stamps, setStamps] = useState(4);
  const [pan, setPan] = useState({ x: 0, y: 0 }), hold = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null), em = useRef(16);
  const [, main, deep, page, mid] = paints[paint], full = stamps >= 6;
  const wallet: { name: string; side: string; tone: number; line: string; art?: ReactNode; photo?: string; body: string; does?: [string, () => void] }[] = [
    { name: "Gift card", side: "₹500", tone: 3, line: "From Meher", body: "Sent on WhatsApp, spent at your cafe." },
    { name: "10 coffees", side: "7 left", tone: 2, line: "Paid upfront", art: <Marks n={7} of={10} />, body: "They pay once and drop in often. You know what's coming in." },
    { name: "Stamps", side: `${stamps} of 6`, tone: 1, line: full ? "Card full" : "A brownie, on us", art: <Marks n={stamps} of={6} />, body: full ? "The brownie is theirs on the next visit." : `${6 - stamps} more ${6 - stamps === 1 ? "visit" : "visits"} to a free brownie.`, does: [full ? "Start a new card" : "Give a stamp", () => setStamps(full ? 0 : stamps + 1)] },
    { name: "The usual?", side: "₹230", tone: 0, line: "Cold coffee, bun maska", photo: "/food/cold.webp", body: "Their last order, ready in one tap.", does: ["Order it again", () => { setCount(count + 2); setOpen(null); }] },
  ];
  const go = (t: typeof tab) => { setOpen(null); setTab(t); }, look = (v: View) => { setOpen(null); setPan({ x: 0, y: 0 }); setView(v); };
  const drag = view === "pile" && open === null && tab === "menu" ? {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => { em.current = parseFloat(getComputedStyle(e.currentTarget).fontSize); hold.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false }; },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => { const h = hold.current; if (!h || !e.buttons) return; const dx = e.clientX - h.x, dy = e.clientY - h.y; if (!h.moved) { if (Math.hypot(dx, dy) < 6) return; h.moved = true; e.currentTarget.setPointerCapture(e.pointerId); } setPan({ x: Math.max(-6, Math.min(5, h.px + dx / em.current)), y: Math.max(-8, Math.min(2, h.py + dy / em.current)) }); },
  } : {};
  const dish = open !== null && tab === "menu" ? pocketMenu[open] : null, card = open !== null && tab === "wallet" ? wallet[open] : null;
  return (
    <section className="pocket" id="app" aria-labelledby="t-app" style={{ "--main": main, "--deep": deep, "--page": page, "--mid": mid } as CSSProperties}>
      <div className="wrap pk-in">
        <div className="pk-text">
          <h2 id="t-app">{pocket.title}</h2>
          <p className="lead">{pocket.text}</p>
          <fieldset><legend>{pocket.pick}</legend><div className="pk-paints">{paints.map(([name, c], i) => <button type="button" key={name} aria-label={name} title={name} aria-pressed={i === paint} style={{ "--c": c } as CSSProperties} onClick={() => setPaint(i)} />)}</div></fieldset>
          <p className="pk-note">{pocket.note}</p>
        </div>
        <div className="pk-phone">
          <div className={`pk-head${open !== null ? " away" : ""}`} inert={open !== null}><b>{tab === "menu" ? "Your cafe" : "Kabir’s cards"}</b>{tab === "menu" && <div className="pk-views" role="group" aria-label="How to show the menu" style={{ "--n": views.findIndex((v) => v[0] === view) } as CSSProperties}><i aria-hidden="true" />{views.map(([id, name, d]) => <button type="button" key={id} aria-label={name} title={name} aria-pressed={view === id} onClick={() => look(id)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg></button>)}</div>}</div>
          {open !== null && <button type="button" className="pk-back" aria-label="Back" onClick={() => setOpen(null)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5-7 7 7 7" /></svg></button>}
          <div className={`pk-area${tab === "menu" ? "" : " left"}${view === "pile" ? " loose" : view === "stack" ? " tight" : ""}`} inert={tab !== "menu"} {...drag} onClickCapture={(e) => { if (hold.current?.moved) { e.preventDefault(); e.stopPropagation(); } hold.current = null; }}>
            {pocketMenu.map((d, i) => { const p = open === i && tab === "menu" ? { x: 1, y: 0, r: 0, s: 1.6 } : placeOf(view, i), put = open === null && view === "pile" ? pan : { x: 0, y: 0 }, gone = (tab === "menu" && open !== null && open !== i) || (view === "grid" && i > 5); return (
              <button type="button" key={d.name} className={`pk-dish t${i % 4}${gone ? " gone" : ""}${open === i ? " up" : ""}`} inert={gone || open === i} aria-label={`${d.name}, ${rupees(d.price)}. Open`} onClick={() => setOpen(i)} onDragStart={(e) => e.preventDefault()}
                style={{ transform: `translate(${p.x + put.x}em, ${p.y + put.y + (gone ? 3 : 0)}em) rotate(${p.r}deg) scale(${gone ? p.s * 0.9 : p.s})`, zIndex: open === i ? 30 : view === "pile" ? over[i] : i, "--i": i } as CSSProperties}><b>{d.name}</b><small>{rupees(d.price)}</small><img src={d.photo} width={360} height={360} alt="" loading="lazy" draggable={false} /></button>); })}
          </div>
          <div className={`pk-area pk-wallet${tab === "wallet" ? "" : " right"}`} inert={tab !== "wallet"}>
            {wallet.map((c, i) => { const gone = tab === "wallet" && open !== null && open !== i, y = open === i && tab === "wallet" ? 0.2 : 0.4 + i * 3.7; return (
              <button type="button" key={c.name} className={`pk-card t${c.tone}${gone ? " gone" : ""}${c.photo ? " shot" : ""}`} inert={gone || (open === i && tab === "wallet")} onClick={() => setOpen(i)} style={{ transform: `translateY(${gone ? y + 9 : y}em)`, zIndex: i, "--i": i } as CSSProperties}>{c.photo && <img src={c.photo} width={360} height={360} alt="" loading="lazy" />}<span><b>{c.name}</b><i>{c.side}</i></span>{c.art}<small>{c.line}</small></button>); })}
          </div>
          {dish && <div className="pk-more" key={dish.name}><p>{dish.about}</p><button type="button" onClick={() => { setCount(count + 1); setOpen(null); }}>Add, {rupees(dish.price)}</button></div>}
          {card && <div className="pk-more low" key={card.name}><p aria-live="polite">{card.body}</p>{card.does && <button type="button" onClick={card.does[1]}>{card.does[0]}</button>}</div>}
          <div className={`pk-tabs${open !== null ? " away" : ""}`} role="group" aria-label="Screens" inert={open !== null} style={{ "--n": tab === "menu" ? 0 : 1 } as CSSProperties}><i aria-hidden="true" /><button type="button" aria-pressed={tab === "menu"} onClick={() => go("menu")}>Menu{count > 0 && <em key={count}>{count}</em>}</button><button type="button" aria-pressed={tab === "wallet"} onClick={() => go("wallet")}>Wallet</button></div>
        </div>
      </div>
    </section>
  );
}
