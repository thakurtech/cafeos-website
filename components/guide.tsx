"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { greetings, guide, unnamed, type Mood } from "@/content/site";
import { cleanName, whatsapp } from "@/lib/logic";
import { fx, hush, level, ready as fetchVoice, sound, speak } from "@/lib/sound";

type Do = { label: string; run?: () => void; href?: string; hot?: boolean };
type Now = { say: string; mood: Mood; does?: Do[]; name?: boolean };
const FACES = ["calm", "talk", "joy", "glad"] as const, FACE: Record<Mood, (typeof FACES)[number]> = { idle: "calm", think: "calm", talk: "talk", point: "talk", cheer: "joy", wave: "glad" };
const $ = (q: string) => document.querySelector<HTMLElement>(q), calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches && !$(".story.live:not(:has(.sy-move))");
const greeting = () => { const h = new Date().getHours(); return greetings[h < 5 ? 0 : h < 12 ? 1 : h < 17 ? 2 : 3]; };
const keep = (k: string, v?: string) => { try { if (v === undefined) return sessionStorage.getItem(k) ?? ""; if (v) sessionStorage.setItem(k, v); else sessionStorage.removeItem(k); } catch {} return ""; };

/** Anna: a virtual guide. She introduces herself, asks for a name, takes the visitor round, and reacts to what they touch.
 * The film makes room for her card (cafeos:room), so she covers nothing. Words are in content/site.ts, her four faces in public/guide/ are AI-made. */
export function Guide({ form = false }: { form?: boolean }) {
  const [now, setNow] = useState<Now | null>(null), [psst, setPsst] = useState(false), [ready, setReady] = useState(false), [rest, setRest] = useState<Mood>("idle"), [name, setName] = useState(""), [mute, setMute] = useState(false), [film, setFilm] = useState(!form);
  const eye = useRef(0), glide = useRef(0), late = useRef<number[]>([]), marked = useRef<HTMLElement | null>(null), pokes = useRef(0), who = useRef<HTMLButtonElement>(null), card = useRef<HTMLElement>(null), wait = useRef<{ what: string; next: Do } | null>(null), base = useRef(0), folded = useRef<Now | null>(null), live = useRef<Now | null>(null), called = useRef("");
  const loud = useSyncExternalStore(sound.watch, () => sound.on, () => false);
  useEffect(() => { live.current = now; document.body.classList.toggle("guiding", !!now); }, [now]);

  const quiet = useCallback(() => { hush(); wait.current = null; clearInterval(eye.current); cancelAnimationFrame(glide.current); late.current.forEach(clearTimeout); late.current = []; marked.current?.classList.remove("gd-mark"); marked.current = null; }, []);
  const soon = (ms: number, f: () => void) => { late.current.push(window.setTimeout(f, ms)); };
  const talk = (line: string, does?: Do[], mood: Mood = "talk", after: Mood = "idle", ask = false) => {
    const say = line.replace("{n}", called.current ? `, ${called.current}` : ""), bare = unnamed(line); base.current = scrollY; folded.current = null; setPsst(false); setNow({ say, does, mood, name: ask });
    const over = () => setNow((n) => (n && n.say === say ? { ...n, mood: after } : n)); if (!speak(bare, over)) soon(Math.min(3200, 900 + say.length * 28), over);
  };
  const bye = useCallback(() => { quiet(); folded.current = null; setNow(null); setRest("idle"); keep("guide", "met"); who.current?.focus({ preventScroll: true }); }, [quiet]);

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
  const fit = (k: "start" | "more") => { quiet(); const f = guide.fit[k]; talk(f.say, f.picks.map((p) => ({ label: p.label, run: () => { if ("next" in p) return fit(p.next); const q = `.plans article:nth-child(${["starter", "growth", "pro"].indexOf(p.plan) + 1})`; walk(q, () => { mark(q); talk(p.say, [{ label: `Get ${p.name}`, run: () => { keep("guide", "form"); location.assign(`/start?plan=${p.plan}`); }, hot: true }, { label: "Back", run: () => fit("start") }], "point"); }, 0.04); } })), "think", "think"); };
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
    navigator.vibrate?.(8); if (now) { const s = guide.tickle[pokes.current++ % guide.tickle.length], back = now; late.current.forEach(clearTimeout); setNow({ ...now, say: s.replace("{n}", name ? `, ${name}` : ""), mood: "cheer" }); speak(unnamed(s), () => {}); soon(sound.on ? 2400 : 1500, () => setNow((n) => (n ? { ...back, mood: "idle" } : n))); return; }
    if (form) return beside(); if (folded.current) { base.current = scrollY; setNow(folded.current); folded.current = null; return; } meet();
  };
  const toggle = () => { const v = !sound.on; sound.set(v); if (!v) return; if (!now) return poke(); const line = [guide.met, guide.shy, guide.again, guide.end, guide.formNamed, ...guide.tour.map((t) => t.say)].find((l) => l.replace("{n}", name ? `, ${name}` : "") === now.say) ?? now.say; setNow({ ...now, mood: "talk" }); speak(unnamed(line), () => setNow((n) => (n ? { ...n, mood: "idle" } : n))); };

  /** What the visitor does in the film. On a tour she answers in words; otherwise only her face, and her voice if sound is on. */
  const seen = (e: Event) => {
    const { what, n } = (e as CustomEvent<{ what: "dish" | "paint" | "gift"; n: number }>).detail, line = what === "gift" ? guide.react.gift : guide.react[what][n]; if (!line) return; late.current.forEach(clearTimeout); late.current = [];
    if (live.current && !live.current.name) talk(line, wait.current?.what === what ? [wait.current.next] : live.current.does, "cheer"); else if (!live.current) { setRest(n % 2 ? "wave" : "cheer"); speak(line, () => {}); soon(1700, () => setRest("idle")); }
  };
  const fresh = useRef({ beside, seen }); useEffect(() => { fresh.current = { beside, seen }; });
  useEffect(() => { // she says hello once per visit, a moment after the page is ready
    const kept = keep("guide"); called.current = keep("guide-name"); setName(called.current);
    const did = (e: Event) => fresh.current.seen(e), a = setTimeout(() => { setReady(true); if (form && kept === "form") fresh.current.beside(); else setRest("wave"); }, 900), b = setTimeout(() => { if (!kept && !live.current) setPsst(true); keep("guide", kept || "met"); }, 2000), c = setTimeout(() => { setPsst(false); setRest("idle"); }, 8500), again = sound.again();
    addEventListener("cafeos:did", did); addEventListener("cafeos:play", bye);
    return () => { [a, b, c].forEach(clearTimeout); again(); quiet(); removeEventListener("cafeos:did", did); removeEventListener("cafeos:play", bye); document.body.classList.remove("guiding"); };
  }, [form, quiet, bye]);
  useEffect(() => { // where she is, and stepping aside when the visitor scrolls on
    let mine = false; const by = () => { mine = true; }, read = () => { const s = $(".story"); setFilm(!!s && scrollY < s.offsetTop + s.offsetHeight - innerHeight * 0.9); if (mine && !form && live.current && !live.current.name && Math.abs(scrollY - base.current) > innerHeight * 0.4) { mine = false; const was = live.current; quiet(); folded.current = { ...was, mood: "idle" }; setNow(null); setRest("idle"); } };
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
  const mood = now?.mood ?? rest, talking = loud && (mood === "talk" || mood === "point");
  useEffect(() => { // her mouth rests in the pauses
    if (!talking) return; let still = 0; const t = setInterval(() => { still = level() > 0.012 ? 0 : still + 1; setMute(still > 3); }, 80); return () => { clearInterval(t); setMute(false); };
  }, [talking]);

  const face = talking && mute ? "calm" : FACE[mood];
  const ear = <button type="button" className="gd-ear" aria-pressed={loud} aria-label={loud ? "Turn sound off" : "Turn sound on"} onClick={toggle}>{loud ? <i><b /><b /><b /><b /></i> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4.500v-15L8 9z" /><path className="line" d="m16.500 9.500 5 5m0-5-5 5" /></svg>}</button>;
  const anna = <button type="button" ref={who} className="gd-who" aria-label={now ? `Tap ${guide.name}` : `${guide.name}, ${guide.role.toLowerCase()}`} onClick={poke}>{ready && FACES.map((f) => <img key={f} className={f === face ? "on" : undefined} src={`/guide/${f}.webp`} alt="" width={400} height={470} draggable={false} />)}</button>;
  return (
    <aside className={`gd${ready ? " on" : ""}${form ? " form" : ""}${now ? " open" : ""}${film ? " air" : ""}`} aria-label={`${guide.name}, ${guide.role.toLowerCase()}`} inert={!ready}>
      {now ? <section className="gd-card" ref={card}>
        {anna}
        <div className="gd-body">
          <header><b>{guide.name}</b><span>{guide.role}</span>{ear}<button type="button" className="gd-x" aria-label={`Close ${guide.name}`} onClick={bye}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button></header>
          <p role="status" key={now.say}>{now.say}</p>
          {now.name && <form className="gd-name" onSubmit={named}><input name="called" aria-label="Your first name" placeholder="Your name" autoComplete="given-name" maxLength={24} enterKeyHint="go" /><button type="submit" className="hot">Say hi</button><button type="button" onClick={() => { keep("guide-asked", "1"); menu(guide.shy); }}>Skip</button></form>}
          {now.does && <div className="gd-do" key={now.does.map((d) => d.label).join()}>{now.does.map((d) => d.href ? <a key={d.label} href={d.href} target="_blank" rel="noopener">{d.label}</a> : <button type="button" key={d.label} className={d.hot ? "hot" : undefined} onClick={() => { fx("tap"); d.run?.(); }}>{d.label}</button>)}</div>}
        </div>
      </section> : <>{psst && <button type="button" className="gd-psst" onClick={poke}>{guide.psst}</button>}{ear}{anna}</>}
    </aside>
  );
}
