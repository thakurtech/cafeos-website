"use client";

import { useEffect, useRef, useState } from "react";
import { barista } from "@/content/site";
import { whatsapp } from "@/lib/logic";

type Line = { me?: boolean; text: string; go?: { label: string; href: string } };

/** The cup with a face. Its eyes follow the pointer, and it hops when it has something to say. */
function Cup({ talk }: { talk?: boolean }) {
  return (
    <svg className={talk ? "bz-cup talk" : "bz-cup"} viewBox="0 0 64 64" aria-hidden="true">
      <g className="bz-steam"><path d="M25 13c-3-4 3-5 0-9M37 13c-3-4 3-5 0-9" /></g>
      <path d="M47 27h4a7 7 0 0 1 0 14h-6" fill="none" stroke="#fff" strokeWidth="5" /><path d="M13 19h36l-3 31a7 7 0 0 1-7 6H23a7 7 0 0 1-7-6z" fill="#fff" /><path d="M13 19h36l-.6 6H13.600z" fill="#5a2f1b" />
      <g className="bz-eyes" fill="#141c18"><circle cx="25" cy="36" r="2.800" /><circle cx="37" cy="36" r="2.800" /></g><path className="bz-mouth" d="M26 43q5 5 10 0" fill="none" stroke="#141c18" strokeWidth="2.600" strokeLinecap="round" />
    </svg>
  );
}

/** Ask the barista: tap a question, get a set answer. Nothing is typed, stored or sent, and no AI is used. Words are in content/site.ts. */
export function Barista() {
  const [near, setNear] = useState(false), [open, setOpen] = useState(false), [lines, setLines] = useState<Line[]>([{ text: barista.hello }]), [busy, setBusy] = useState(false), [step, setStep] = useState<"ask" | keyof typeof barista.fit>("ask"), [used, setUsed] = useState<string[]>([]);
  const log = useRef<HTMLDivElement>(null), root = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null), wait = useRef(0);
  useEffect(() => { // stays out of the way of the film at the top and of the sign up
    let f = 0; const read = () => { f = 0; const s = document.querySelector<HTMLElement>(".story"), u = document.querySelector("#signup")?.getBoundingClientRect(); setNear(scrollY > (s ? s.offsetTop + s.offsetHeight - innerHeight * 0.5 : 0) && !(u && u.top < innerHeight * 0.6 && u.bottom > innerHeight * 0.3)); }, go = () => { f ||= requestAnimationFrame(read); };
    read(); addEventListener("scroll", go, { passive: true }); return () => { cancelAnimationFrame(f); removeEventListener("scroll", go); };
  }, []);
  useEffect(() => { const el = log.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" }); }, [lines, busy, open]);
  useEffect(() => () => clearTimeout(wait.current), []);
  useEffect(() => { if (!open) return; const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } }; addEventListener("keydown", key); return () => removeEventListener("keydown", key); }, [open]);
  const say = (q: string, a: Line, then?: () => void) => { if (busy) return; setLines((l) => [...l, { me: true, text: q }]); setBusy(true); wait.current = window.setTimeout(() => { setBusy(false); setLines((l) => [...l, a]); then?.(); }, 420); };
  const left = barista.asks.filter((a) => !used.includes(a.q));
  return (
    <div className={near || open ? "bz on" : "bz"} ref={root} inert={!(near || open)} onPointerMove={(e) => { const r = root.current!.getBoundingClientRect(); root.current!.style.setProperty("--ex", String(Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)))); }}>
      {open && <section className="bz-box" aria-label={barista.name}>
        <header><Cup talk={busy} /><div><b>{barista.name}</b><small>{barista.note}</small></div><button type="button" aria-label="Close" onClick={() => { setOpen(false); button.current?.focus(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button></header>
        <div className="bz-log" ref={log} role="log" tabIndex={0} aria-label="Answers">
          {lines.map((l, i) => <p key={i} className={l.me ? "me" : ""}>{l.text}{l.go && <a className="btn" href={l.go.href}>{l.go.label}</a>}</p>)}
          {busy && <p className="bz-dots" aria-label="Pouring an answer"><i /><i /><i /></p>}
        </div>
        <div className="bz-asks">
          {step === "ask" ? <>
            <button type="button" className="hot" onClick={() => say(barista.fitAsk, { text: barista.fit.start.say }, () => setStep("start"))}>{barista.fitAsk}</button>
            {left.map((a) => <button type="button" key={a.q} onClick={() => { say(a.q, { text: a.a }); setUsed((u) => [...u, a.q]); }}>{a.q}</button>)}
            <a href={whatsapp("Hi CafeOS, I have a question.")} target="_blank" rel="noopener">Ask a person on WhatsApp</a>
          </> : barista.fit[step].picks.map((p) => <button type="button" key={p.label} onClick={() => say(p.label, "next" in p ? { text: barista.fit[p.next].say } : { text: p.say, go: { label: `Get ${p.name}`, href: `/start?plan=${p.plan}` } }, () => setStep("next" in p ? p.next : "ask"))}>{p.label}</button>)}
        </div>
      </section>}
      <button type="button" ref={button} className="bz-open" aria-expanded={open} onClick={() => { setOpen(!open); navigator.vibrate?.(8); }}><Cup /><span>{barista.name}</span></button>
    </div>
  );
}
