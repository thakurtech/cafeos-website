"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type FormEvent } from "react";
import { greetings, guide, unnamed, type Mood } from "@/content/site";
import { bring, type Anna } from "@/lib/anna";
import { cleanName, whatsapp } from "@/lib/logic";
import { forget, fx, hush, level, ready as fetchVoice, sound, speak } from "@/lib/sound";

type Do = { label: string; run?: () => void; href?: string; hot?: boolean };
/** beat: how long her voice takes; 0 without sound; missing while the recording loads. */
type Now = { line: string; say: string; mood: Mood; does?: Do[]; name?: boolean; beat?: number; done?: boolean };
const $ = (q: string) => document.querySelector<HTMLElement>(q), calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches && !$(".story.live:not(:has(.sy-move))");
const greeting = () => { const h = new Date().getHours(); return greetings[h < 5 ? 0 : h < 12 ? 1 : h < 17 ? 2 : 3]; };
const keep = (k: string, v?: string) => { try { if (v === undefined) return sessionStorage.getItem(k) ?? ""; if (v) sessionStorage.setItem(k, v); else sessionStorage.removeItem(k); } catch {} return ""; };

/** Her words, one by one, lighting up as she says them. */
const e_delay = (w: Element) => (w as HTMLElement).style.getPropertyValue("--d");
const spell = ({ say, beat }: Now) => { const all = say.split(" "), size = say.length, long = beat ? beat * 0.94 : Math.min(2.6, size * 0.03); let at = 0; return all.map((w, i) => { const d = (at / size) * long; at += w.length + 1; return <span key={i} className={beat === undefined ? "wait" : undefined} style={{ "--d": `${d.toFixed(2)}s` } as CSSProperties}>{w}{i < all.length - 1 ? " " : ""}</span>; }); };

/** How open her mouth is: her voice when sound is on, otherwise a made-up murmur. */
const voice = () => { if (sound.on) return level(); const t = performance.now() / 1000; return Math.max(0, Math.sin(t * 11) * 0.06 + Math.sin(t * 6.300 + 1) * 0.050); };
function Figure({ mood, says }: { mood: Mood; says: boolean }) {
  const box = useRef<HTMLSpanElement>(null), anna = useRef<Anna | null>(null), last = useRef({ mood, says });
  useEffect(() => { anna.current = bring(box.current!, voice, calm()); anna.current.mood(last.current.mood, last.current.says); return () => anna.current?.free(); }, []);
  useEffect(() => { last.current = { mood, says }; anna.current?.mood(mood, says); }, [mood, says]);
  return <span className="an" ref={box}>{["calm", "talk", "joy"].map((b) => <img key={b} className="an-body" data-body={b} src={`/guide/anna-${b}.svg`} alt="" width={542} height={606} draggable={false} />)}<span className="an-head"><img src="/guide/anna-head.svg" alt="" width={542} height={606} draggable={false} /><svg viewBox="0 0 542 606" aria-hidden="true" /></span></span>;
}

/** Anna: a virtual guide. She introduces herself, asks for a name, takes the visitor round, and reacts to what they touch.
 * The film makes room for her card (cafeos:room), so she covers nothing. Words are in content/site.ts, she is drawn from AI-made pictures and moved by lib/anna.ts. */
export function Guide({ form = false }: { form?: boolean }) {
  const [now, setNow] = useState<Now | null>(null), [psst, setPsst] = useState(false), [ready, setReady] = useState(false), [rest, setRest] = useState<Mood>("idle"), [name, setName] = useState(""), [film, setFilm] = useState(!form);
  const eye = useRef(0), glide = useRef(0), late = useRef<number[]>([]), marked = useRef<HTMLElement | null>(null), pokes = useRef(0), who = useRef<HTMLButtonElement>(null), card = useRef<HTMLElement>(null), wait = useRef<{ what: string; next: Do } | null>(null), base = useRef(0), folded = useRef<Now | null>(null), live = useRef<Now | null>(null), called = useRef(""), turn = useRef(0), words = useRef<HTMLParagraphElement>(null);
  const loud = useSyncExternalStore(sound.watch, () => sound.on, () => false);
  useEffect(() => { live.current = now; document.body.classList.toggle("guiding", !!now); }, [now]);

  const quiet = useCallback(() => { forget(); wait.current = null; clearInterval(eye.current); cancelAnimationFrame(glide.current); late.current.forEach(clearTimeout); late.current = []; marked.current?.classList.remove("gd-mark"); marked.current = null; }, []);
  const soon = (ms: number, f: () => void) => { late.current.push(window.setTimeout(f, ms)); };
  const talk = (line: string, does?: Do[], mood: Mood = "talk", after: Mood = "idle", ask = false) => {
    const me = ++turn.current, say = line.replace("{n}", called.current ? `, ${called.current}` : ""); late.current.forEach(clearTimeout); late.current = []; base.current = scrollY; folded.current = null; setPsst(false);
    const show = (beat?: number) => { if (turn.current === me) setNow({ line, say, does, mood, name: ask, beat }); }, over = () => { if (turn.current === me) setNow((n) => n && { ...n, mood: after, done: true }); }, when = speak(unnamed(line), over, show);
    if (when === "later" && live.current) return setNow((n) => (n ? { ...n, does, name: ask } : { line, say, does, mood, name: ask, beat: 0 })); // she finishes her sentence first, the buttons are ready at once
    show(when ? undefined : 0); if (!when) soon(Math.min(3600, 700 + say.length * 45), over);
  };
  const bye = useCallback(() => { turn.current++; quiet(); hush(); folded.current = null; setNow(null); setRest("idle"); keep("guide", "met"); who.current?.focus({ preventScroll: true }); }, [quiet]);

  /** She starts talking at once while the page glides to the place. Any scroll by the visitor takes over. */
  const walk = (at: number | string, then: () => void, block = 0.12) => {
    quiet(); const s = $(".story"), el = typeof at === "string" ? $(at) : null; then(); if (typeof at === "string" ? !el : !s) return;
    const place = () => (typeof at === "number" ? s!.offsetTop + (at / 6) * (s!.offsetHeight - innerHeight) : el!.getBoundingClientRect().top + scrollY - innerHeight * block);
    if (calm()) { scrollTo({ top: place(), behavior: "instant" }); base.current = scrollY; return; }
    const a = scrollY, t0 = performance.now(), off = () => { cancelAnimationFrame(glide.current); base.current = scrollY; removeEventListener("wheel", off); removeEventListener("touchmove", off); };
    addEventListener("wheel", off, { passive: true }); addEventListener("touchmove", off, { passive: true });
    const step = (t: number) => { const k = Math.min(1, Math.max(0, (t - t0) / 800)), e = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; scrollTo({ top: a + (place() - a) * e, behavior: "instant" }); base.current = scrollY; if (k < 1) glide.current = requestAnimationFrame(step); else off(); }; glide.current = requestAnimationFrame(step);
  };
  const mark = (q: string) => { marked.current = $(q); marked.current?.classList.add("gd-mark"); };

  const menu = (say: string, mood: Mood = "wave") => { quiet(); fetchVoice(unnamed(guide.tour[0].say)); talk(say, [{ label: "Show me how it works", run: () => tour(0), hot: true }, { label: "Find my plan", run: () => fit("start") }, { label: "Help me sign up", run: signUp }, { label: "I have a question", run: () => ask() }], mood); };
  const meet = () => { quiet(); if (called.current || keep("guide-asked")) return menu(guide.again); talk(`${greeting()} ${guide.hello}`, undefined, "wave", "idle", true); };
  const named = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const n = cleanName(String(new FormData(e.currentTarget).get("called") ?? "")); (document.activeElement as HTMLElement | null)?.blur(); keep("guide-asked", "1"); if (!n) return menu(guide.shy); called.current = n; setName(n); keep("guide-name", n); dispatchEvent(new Event("cafeos:name")); menu(guide.met, "cheer"); };
  const tour = (i: number) => {
    const s = guide.tour[i]; if (!s) return menu(guide.end, "cheer");
    walk(s.at, () => { const next: Do = { label: s.next ?? "Next", run: () => tour(i + 1), hot: true }; fetchVoice(unnamed(guide.tour[i + 1]?.say ?? guide.end)); if (s.wait) { guide.react[s.wait].forEach(fetchVoice); wait.current = { what: s.wait, next }; } talk(s.say, [s.wait ? { label: "Skip", run: next.run } : next], "point"); }, 0.02);
  };
  const fit = (k: "start" | "more") => { quiet(); const f = guide.fit[k]; talk(f.say, f.picks.map((p) => ({ label: p.label, run: () => { if ("next" in p) return fit(p.next); const q = `.plans article:nth-child(${["starter", "growth", "pro"].indexOf(p.plan) + 1})`; walk(q, () => { mark(q); talk(p.say, [{ label: `Get ${p.name}`, run: () => { keep("guide", "form"); location.assign(`/start?plan=${p.plan}`); }, hot: true }], "point"); }, 0.04); } })), "think", "think"); };
  const ask = (say = guide.askMore) => { quiet(); talk(say, [...guide.asks.map((a) => ({ label: a.q, run: () => answer(a.a) })), { label: "Ask on WhatsApp", href: whatsapp("Hi CafeOS, I have a question.") }]); };
  const answer = (a: string) => { quiet(); talk(a, [{ label: "Another question", run: () => ask(guide.askAgain) }, { label: "Show me around", run: () => tour(0) }]); };
  const signUp = () => { keep("guide", "form"); location.assign("/start"); }; // on that page she has a seat above the questions
  /** Stays next to the form and talks about the question that is open. */
  const beside = () => {
    let was = ""; const look = () => {
      const n = Number($(".su-top p")?.textContent?.match(/\d/)?.[0] ?? 0), is = $(".su-done") ? "done" : $(".su .err") ? "fix" : String(n); if (is === was) return; was = is; late.current.forEach(clearTimeout);
      if (is === "done") { clearInterval(eye.current); talk(guide.formDone, [{ label: `Bye, ${guide.name}`, run: bye, hot: true }], "cheer", "wave"); } else if (is === "fix") talk(guide.formFix, undefined, "think"); else talk(n < 2 && called.current ? guide.formNamed : guide.form[n - 1] ?? guide.form[0], undefined, n > 1 ? "cheer" : "talk");
    }; look(); clearInterval(eye.current); eye.current = window.setInterval(look, 200);
  };
  const poke = () => {
    navigator.vibrate?.(8); if (now) return talk(guide.tickle[pokes.current++ % guide.tickle.length], now.does, "cheer", "idle", now.name);
    if (form) return beside(); if (folded.current) { base.current = scrollY; setNow(folded.current); folded.current = null; return; } meet();
  };
  const toggle = () => { const v = !sound.on; sound.set(v); if (!v) return setNow((n) => n && { ...n, mood: "idle", done: true }); if (now) talk(now.line, now.does, "talk", "idle", now.name); else poke(); };

  /** What the visitor does in the film. On a tour she answers in words; otherwise only her face, and her voice if sound is on. */
  const seen = (e: Event) => {
    const { what, n } = (e as CustomEvent<{ what: "dish" | "paint" | "gift"; n: number }>).detail, line = what === "gift" ? guide.react.gift : guide.react[what][n]; if (!line) return; late.current.forEach(clearTimeout); late.current = [];
    if (live.current && !live.current.name) talk(line, wait.current?.what === what ? [wait.current.next] : live.current.does, "cheer"); else if (!live.current) { setRest(n % 2 ? "wave" : "cheer"); speak(line); soon(1700, () => setRest("idle")); }
  };
  const fresh = useRef({ beside, seen }); useEffect(() => { fresh.current = { beside, seen }; });
  useEffect(() => { // she says hello once per visit, a moment after the page is ready
    const kept = keep("guide"); called.current = keep("guide-name"); setName(called.current);
    const did = (e: Event) => fresh.current.seen(e), a = setTimeout(() => { setReady(true); if (form && kept === "form") fresh.current.beside(); else setRest("wave"); }, 900), b = setTimeout(() => { if (!kept && !live.current) setPsst(true); keep("guide", kept || "met"); }, 2000), c = setTimeout(() => { setPsst(false); setRest("idle"); }, 8500), again = sound.again();
    addEventListener("cafeos:did", did); addEventListener("cafeos:play", bye);
    return () => { [a, b, c].forEach(clearTimeout); again(); quiet(); hush(); removeEventListener("cafeos:did", did); removeEventListener("cafeos:play", bye); document.body.classList.remove("guiding"); };
  }, [form, quiet, bye]);
  useEffect(() => { // where she is, and stepping aside when the visitor scrolls on
    let mine = false; const by = () => { mine = true; }, read = () => { const s = $(".story"); setFilm(!!s && scrollY < s.offsetTop + s.offsetHeight - innerHeight * 0.9); if (mine && !form && live.current && !live.current.name && Math.abs(scrollY - base.current) > innerHeight * 0.4) { mine = false; const was = live.current; turn.current++; quiet(); folded.current = { ...was, mood: "idle", done: true }; setNow(null); setRest("idle"); } };
    const stop = () => { mine = false; }; read(); addEventListener("scroll", read, { passive: true }); addEventListener("wheel", by, { passive: true }); addEventListener("touchmove", by, { passive: true }); addEventListener("click", stop);
    return () => { removeEventListener("scroll", read); removeEventListener("wheel", by); removeEventListener("touchmove", by); removeEventListener("click", stop); };
  }, [form, quiet]);
  useEffect(() => { // the film gives her card its own space
    const el = card.current, tell = () => { const px = el && film ? Math.max(0, Math.round(innerHeight - el.getBoundingClientRect().top)) : 0; $(".story")?.style.setProperty("--room", `${px}px`); dispatchEvent(new CustomEvent("cafeos:room", { detail: px })); };
    tell(); if (!el) return; const ro = new ResizeObserver(tell); ro.observe(el); return () => ro.disconnect();
  }, [now, film]);
  useEffect(() => { // stay above the keyboard
    const v = visualViewport; if (!v || !now?.name) return; const lift = () => card.current?.parentElement?.style.setProperty("--keys", `${Math.max(0, innerHeight - v.height - v.offsetTop)}px`); v.addEventListener("resize", lift); v.addEventListener("scroll", lift); lift(); const box = card.current?.parentElement; return () => { v.removeEventListener("resize", lift); v.removeEventListener("scroll", lift); box?.style.removeProperty("--keys"); };
  }, [now?.name]);
  useEffect(() => { if (!now) return; const key = (e: KeyboardEvent) => { if (e.key === "Escape") bye(); }; addEventListener("keydown", key); return () => removeEventListener("keydown", key); }, [now, bye]);
  useEffect(() => { // a long line rolls up as she reads it
    const p = words.current; if (!p || now?.beat === undefined || now.done || p.scrollHeight <= p.clientHeight + 2) return; const t = [...p.children].map((w) => setTimeout(() => { const e = w as HTMLElement; if (e.offsetTop - p.offsetTop + e.offsetHeight > p.scrollTop + p.clientHeight + 2) p.scrollTo({ top: e.offsetTop - p.offsetTop - e.offsetHeight, behavior: "smooth" }); }, parseFloat(e_delay(w)) * 1000)); return () => t.forEach(clearTimeout);
  }, [now?.say, now?.beat, now?.done]);
  const mood = now?.mood ?? rest, talking = !!now && !now.done && mood !== "think" && (now.beat !== undefined);

  const ear = <button type="button" className="gd-ear" aria-pressed={loud} aria-label={loud ? "Turn sound off" : "Turn sound on"} onClick={toggle}>{loud ? <i><b /><b /><b /><b /></i> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4.500v-15L8 9z" /><path className="line" d="m16.500 9.500 5 5m0-5-5 5" /></svg>}</button>;
  const anna = <button type="button" ref={who} className="gd-who" aria-label={now ? `Tap ${guide.name}` : `${guide.name}, ${guide.role.toLowerCase()}`} onClick={poke}>{ready && <Figure mood={mood} says={talking} />}</button>;
  return (
    <aside className={`gd${ready ? " on" : ""}${form ? " form" : ""}${now ? " open" : ""}${talking ? " says" : ""}${film ? " air" : ""}`} aria-label={`${guide.name}, ${guide.role.toLowerCase()}`} inert={!ready}>
      {now ? <section className="gd-card" ref={card}>
        {anna}
        <div className="gd-body">
          <header><b>{guide.name}</b><span>{guide.role}</span>{ear}<button type="button" className="gd-x" aria-label={`Close ${guide.name}`} onClick={bye}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button></header>
          <p role="status" ref={words} key={`${now.say}${now.beat ?? "-"}`} className={now.done ? "done" : undefined}>{spell(now)}</p>
          {now.name && <form className="gd-name" onSubmit={named}><input name="called" aria-label="Your first name" placeholder="Your name" autoComplete="given-name" maxLength={24} enterKeyHint="go" /><button type="submit" className="hot">Say hi</button><button type="button" onClick={() => { keep("guide-asked", "1"); menu(guide.shy); }}>Skip</button></form>}
          {now.does && <div className="gd-do" key={now.does.map((d) => d.label).join()}>{now.does.map((d) => d.href ? <a key={d.label} href={d.href} target="_blank" rel="noopener">{d.label}</a> : <button type="button" key={d.label} className={d.hot ? "hot" : undefined} onClick={() => { fx("tap"); d.run?.(); }}>{d.label}</button>)}</div>}
        </div>
      </section> : <>{psst && <button type="button" className="gd-psst" onClick={poke}>{guide.psst}</button>}{ear}{anna}</>}
    </aside>
  );
}
